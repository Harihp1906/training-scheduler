import { useCallback, useEffect, useRef, useState } from 'react';
import { createGearDetector } from './gearDetector';

// AI proctoring for the final exam. Everything runs in the student's browser.
// - Face model: head turned left / right / up, face missing, extra faces, mouth movement
// - Object model: phone, another person, book or laptop in view
// - Gear model (D-FINE, Objects365): headphones, earphones and phones
// - Audio model: speech — flagged only while the student's own mouth is moving,
//   so background noise and other voices in the room are ignored
// - Page: tab switches, leaving the window or full screen, screen share / camera stopped
// Looking straight or down is allowed. Each problem becomes a timestamped flag.

const MODELS = 'https://storage.googleapis.com/mediapipe-models';

// MediaPipe's browser bundles are served from /public as they are (copied from the npm packages) and
// loaded at runtime. Bundling them makes webpack warn about their internal dynamic imports, and a
// production build on a CI host treats those warnings as errors.
const loadMediaPipe = () => Promise.all([
  import(/* webpackIgnore: true */ `${window.location.origin}${process.env.PUBLIC_URL}/mediapipe/vision_bundle.mjs`),
  import(/* webpackIgnore: true */ `${window.location.origin}${process.env.PUBLIC_URL}/mediapipe-audio/audio_bundle.mjs`),
]);
const FACE_MODEL = `${MODELS}/face_landmarker/face_landmarker/float16/1/face_landmarker.task`;
const OBJECT_MODEL = `${MODELS}/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite`;
const AUDIO_MODEL = `${MODELS}/audio_classifier/yamnet/float32/1/yamnet.tflite`;

const YAW_LIMIT = 0.13;   // sideways nose movement from the baseline (share of face width)
const PITCH_LIMIT = 0.07; // upward nose movement from the baseline (share of face height)

// How long each problem must last before it is flagged (ms).
const HOLD = {
  right: 1200, left: 1200, up: 1200, noFace: 2000, multiFace: 800,
  phone: 1500, person: 1500, object: 2500, speaking: 1500, headset: 1800,
};

const GROUPS = {
  face: ['right', 'left', 'up', 'noFace', 'multiFace'],
  objects: ['phone', 'person', 'object'],
  voice: ['speaking'],
  gear: ['headset'],
};

const SPEECH_LABELS = [
  'Speech', 'Conversation', 'Narration, monologue', 'Whispering', 'Babbling',
  'Male speech, man speaking', 'Female speech, woman speaking', 'Child speech, kid speaking',
];

export const FLAG_LABELS = {
  right: 'Turned head to the right',
  left: 'Turned head to the left',
  up: 'Looked up',
  noFace: 'Face not visible',
  multiFace: 'More than one face in camera',
  phone: 'Mobile phone detected',
  person: 'Another person detected',
  object: 'Book or second device detected',
  speaking: 'Candidate was speaking',
  headset: 'Headphones or earphones detected',
  tab: 'Switched tab or minimised the window',
  blur: 'Left the exam window',
  fullscreen: 'Exited full screen',
  screenStop: 'Stopped screen sharing',
  cameraStop: 'Camera or microphone turned off',
};

function headPose(lm) {
  const nose = lm[1];
  const sideA = lm[234];
  const sideB = lm[454];
  const top = lm[10];
  const chin = lm[152];
  return {
    yaw: (nose.x - sideA.x) / ((sideB.x - sideA.x) || 1),
    pitch: (nose.y - top.y) / ((chin.y - top.y) || 1),
  };
}

export default function useProctor() {
  const videoRef = useRef(null);
  const camStream = useRef(null);
  const screenStream = useRef(null);
  // Every stream ever opened, so a stray one (e.g. from a double click) can never keep the camera light on.
  const allStreams = useRef(new Set());
  const cameraRequest = useRef(null);
  const faceModel = useRef(null);
  const objectModel = useRef(null);
  const audioModel = useRef(null);
  const gearModel = useRef(null);
  const gearPhoneAt = useRef(0); // last time the gear model saw a phone
  const audioCtx = useRef(null);
  const baseline = useRef(null);
  const calib = useRef([]);
  const conds = useRef({});        // kind -> { since, flagged }
  const jaw = useRef([]);          // recent jawOpen scores
  const mouthMovingAt = useRef(0); // last time the mouth was moving
  const startTime = useRef(0);
  const activeRef = useRef(false);

  const [cameraReady, setCameraReady] = useState(false);
  const [screenReady, setScreenReady] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const [modelError, setModelError] = useState('');
  const [calibrated, setCalibrated] = useState(false);
  const [issues, setIssues] = useState([]);
  const [heard, setHeard] = useState(false);
  const [alert, setAlert] = useState(null);
  const [flags, setFlags] = useState([]);
  const [active, setActive] = useState(false);

  const addFlag = useCallback((type) => {
    if (!activeRef.current) return;
    const secs = Math.floor((Date.now() - startTime.current) / 1000);
    const flag = {
      type,
      label: FLAG_LABELS[type],
      at: new Date().toISOString(),
      examTime: `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`,
    };
    setFlags((f) => [...f, flag]);
    setAlert(flag);
  }, []);

  // Each detector reports which of its problems are present right now.
  // A problem is flagged once it has lasted its HOLD time, then again only after it clears.
  const report = useCallback((group, present) => {
    const now = Date.now();
    GROUPS[group].forEach((kind) => {
      if (present.includes(kind)) {
        const c = conds.current[kind] || (conds.current[kind] = { since: now, flagged: false });
        if (!c.flagged && now - c.since >= HOLD[kind]) {
          c.flagged = true;
          addFlag(kind);
        }
      } else {
        delete conds.current[kind];
      }
    });
    setIssues(Object.keys(conds.current).map((k) => FLAG_LABELS[k]));
  }, [addFlag]);

  useEffect(() => {
    if (!alert) return undefined;
    const t = setTimeout(() => setAlert(null), 4000);
    return () => clearTimeout(t);
  }, [alert]);

  // Load the three AI models once.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [{ FaceLandmarker, FilesetResolver, ObjectDetector }, { AudioClassifier, FilesetResolver: AudioFilesetResolver }] =
          await loadMediaPipe();
        const vision = await FilesetResolver.forVisionTasks(`${process.env.PUBLIC_URL}/mediapipe`);
        const audio = await AudioFilesetResolver.forAudioTasks(`${process.env.PUBLIC_URL}/mediapipe-audio`);
        const [face, objects, sound, gear] = await Promise.all([
          FaceLandmarker.createFromOptions(vision, {
            baseOptions: { modelAssetPath: FACE_MODEL, delegate: 'GPU' },
            runningMode: 'VIDEO',
            numFaces: 2,
            outputFaceBlendshapes: true,
          }),
          ObjectDetector.createFromOptions(vision, {
            baseOptions: { modelAssetPath: OBJECT_MODEL, delegate: 'GPU' },
            runningMode: 'VIDEO',
            scoreThreshold: 0.45,
            categoryAllowlist: ['cell phone', 'remote', 'person', 'book', 'laptop'],
          }),
          AudioClassifier.createFromOptions(audio, {
            baseOptions: { modelAssetPath: AUDIO_MODEL },
            maxResults: 5,
          }),
          createGearDetector(),
        ]);
        if (cancelled) { face.close(); objects.close(); sound.close(); gear.close(); return; }
        faceModel.current = face;
        objectModel.current = objects;
        audioModel.current = sound;
        gearModel.current = gear;
        setModelReady(true);
      } catch (err) {
        console.error('Proctoring models failed to load:', err);
        if (!cancelled) setModelError('The AI monitor could not load. Check your internet connection and reload.');
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const startCamera = useCallback(async () => {
    // A second click while the permission prompt is open reuses the same request instead of opening another camera.
    if (cameraRequest.current) return cameraRequest.current;
    const live = camStream.current?.getTracks().some((t) => t.readyState === 'live');
    if (live) return undefined;
    cameraRequest.current = navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480 },
      audio: { echoCancellation: true, noiseSuppression: true },
    });
    let stream;
    try {
      stream = await cameraRequest.current;
    } finally {
      cameraRequest.current = null;
    }
    allStreams.current.add(stream);
    camStream.current = stream;
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
      await videoRef.current.play().catch(() => {});
    }
    stream.getTracks().forEach((t) => t.addEventListener('ended', () => {
      setCameraReady(false);
      addFlag('cameraStop');
    }));
    setCameraReady(true);
  }, [addFlag]);

  // Returns false when the student shared a tab or a window instead of the entire screen.
  const startScreen = useCallback(async () => {
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: { displaySurface: 'monitor' }, audio: false });
    const track = stream.getVideoTracks()[0];
    if (track.getSettings().displaySurface && track.getSettings().displaySurface !== 'monitor') {
      stream.getTracks().forEach((t) => t.stop());
      return false;
    }
    allStreams.current.add(stream);
    screenStream.current = stream;
    track.addEventListener('ended', () => {
      setScreenReady(false);
      addFlag('screenStop');
    });
    setScreenReady(true);
    return true;
  }, [addFlag]);

  // Re-attach the camera when the video element changes (setup screen -> exam screen).
  const attachVideo = useCallback((el) => {
    videoRef.current = el;
    if (el && camStream.current && el.srcObject !== camStream.current) {
      el.srcObject = camStream.current;
      el.play().catch(() => {});
    }
  }, []);

  const videoFrame = () => {
    const v = videoRef.current;
    return v && v.readyState >= 2 ? v : null;
  };

  // Face: head direction, face count and mouth movement, 5 times a second.
  useEffect(() => {
    if (!modelReady || !cameraReady) return undefined;
    const timer = setInterval(() => {
      const video = videoFrame();
      if (!video) return;
      let result;
      try { result = faceModel.current.detectForVideo(video, performance.now()); } catch { return; }
      const faces = result.faceLandmarks || [];

      if (faces.length === 1) {
        const shapes = result.faceBlendshapes?.[0]?.categories || [];
        const jawOpen = shapes.find((s) => s.categoryName === 'jawOpen')?.score || 0;
        jaw.current = [...jaw.current.slice(-9), jawOpen];
        const range = Math.max(...jaw.current) - Math.min(...jaw.current);
        if (range > 0.08) mouthMovingAt.current = Date.now();
      }

      if (faces.length === 0) return report('face', ['noFace']);
      if (faces.length > 1) return report('face', ['multiFace']);

      const pose = headPose(faces[0]);
      if (!baseline.current) {
        calib.current.push(pose);
        if (calib.current.length >= 15) {
          const n = calib.current.length;
          baseline.current = {
            yaw: calib.current.reduce((s, p) => s + p.yaw, 0) / n,
            pitch: calib.current.reduce((s, p) => s + p.pitch, 0) / n,
          };
          setCalibrated(true);
        }
        return report('face', []);
      }
      const dYaw = pose.yaw - baseline.current.yaw;
      const dPitch = pose.pitch - baseline.current.pitch;
      // Nose toward the camera-image left = the student turned to their right.
      if (dYaw < -YAW_LIMIT) report('face', ['right']);
      else if (dYaw > YAW_LIMIT) report('face', ['left']);
      else if (dPitch < -PITCH_LIMIT) report('face', ['up']);
      else report('face', []);
    }, 200);
    return () => clearInterval(timer);
  }, [modelReady, cameraReady, report]);

  // Objects: phone, extra person, book / laptop, once a second.
  useEffect(() => {
    if (!modelReady || !cameraReady) return undefined;
    const timer = setInterval(() => {
      const video = videoFrame();
      if (!video) return;
      let result;
      try { result = objectModel.current.detectForVideo(video, performance.now()); } catch { return; }
      const names = (result.detections || []).map((d) => d.categories[0]?.categoryName);
      const present = [];
      const gearSawPhone = Date.now() - gearPhoneAt.current < 2500;
      if (names.includes('cell phone') || names.includes('remote') || gearSawPhone) present.push('phone');
      if (names.filter((n) => n === 'person').length > 1) present.push('person');
      if (names.includes('book') || names.includes('laptop')) present.push('object');
      report('objects', present);
    }, 1000);
    return () => clearInterval(timer);
  }, [modelReady, cameraReady, report]);

  // Gear: headphones, earphones and phones with the larger Objects365 model, every 2 seconds.
  useEffect(() => {
    if (!modelReady || !cameraReady) return undefined;
    let busy = false;
    const timer = setInterval(async () => {
      const video = videoFrame();
      if (!video || busy) return;
      busy = true;
      try {
        const found = gearModel.current.found(await gearModel.current.detect(video));
        if (found.includes('phone')) gearPhoneAt.current = Date.now();
        report('gear', found.includes('headphones') || found.includes('earphones') ? ['headset'] : []);
      } catch (err) {
        console.error('Gear detection failed:', err);
      } finally {
        busy = false;
      }
    }, 2000);
    return () => clearInterval(timer);
  }, [modelReady, cameraReady, report]);

  // Voice: classify the last second of microphone audio every second.
  useEffect(() => {
    if (!modelReady || !cameraReady || !camStream.current?.getAudioTracks().length) return undefined;
    const ctx = new AudioContext();
    audioCtx.current = ctx;
    const source = ctx.createMediaStreamSource(camStream.current);
    const processor = ctx.createScriptProcessor(4096, 1, 1);
    const mute = ctx.createGain();
    mute.gain.value = 0;
    const size = ctx.sampleRate; // one second
    const ring = new Float32Array(size);
    let pos = 0;
    processor.onaudioprocess = (e) => {
      const input = e.inputBuffer.getChannelData(0);
      for (let i = 0; i < input.length; i++) { ring[pos] = input[i]; pos = (pos + 1) % size; }
    };
    source.connect(processor);
    processor.connect(mute);
    mute.connect(ctx.destination);

    const timer = setInterval(() => {
      const clip = new Float32Array(size);
      clip.set(ring.subarray(pos));
      clip.set(ring.subarray(0, pos), size - pos);
      let results;
      try { results = audioModel.current.classify(clip, ctx.sampleRate); } catch { return; }
      const speech = results.some((r) => (r.classifications[0]?.categories || [])
        .some((c) => SPEECH_LABELS.includes(c.categoryName) && c.score > 0.3));
      setHeard(speech);
      // Speech counts only while the student's own mouth is moving.
      const ownVoice = speech && Date.now() - mouthMovingAt.current < 1500;
      report('voice', ownVoice ? ['speaking'] : []);
    }, 1000);

    return () => {
      clearInterval(timer);
      processor.disconnect();
      source.disconnect();
      ctx.close().catch(() => {});
    };
  }, [modelReady, cameraReady, report]);

  // Page-level monitoring while the exam is running.
  useEffect(() => {
    if (!active) return undefined;
    const onVisibility = () => { if (document.hidden) addFlag('tab'); };
    const onBlur = () => { if (!document.hidden) addFlag('blur'); };
    const onFullscreen = () => { if (!document.fullscreenElement) addFlag('fullscreen'); };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    document.addEventListener('fullscreenchange', onFullscreen);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('fullscreenchange', onFullscreen);
    };
  }, [active, addFlag]);

  const begin = useCallback(() => {
    conds.current = {};
    startTime.current = Date.now();
    activeRef.current = true;
    setActive(true);
  }, []);

  // Turns off the camera, microphone and screen share, including any stream opened by mistake.
  const stopStreams = () => {
    [camStream.current, screenStream.current, ...allStreams.current]
      .forEach((s) => s && s.getTracks().forEach((t) => t.stop()));
    allStreams.current.clear();
    camStream.current = null;
    screenStream.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    if (audioCtx.current && audioCtx.current.state !== 'closed') audioCtx.current.close().catch(() => {});
  };

  const stopAll = useCallback(() => {
    activeRef.current = false;
    setActive(false);
    setCameraReady(false);
    stopStreams();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }, []);

  // Release camera, microphone, screen and models when leaving the page.
  useEffect(() => () => {
    stopStreams();
    [faceModel, objectModel, audioModel, gearModel].forEach((m) => m.current && m.current.close());
  }, []);

  const clear = issues.length === 0;
  let status = clear ? 'All clear — looking at the screen' : issues.join(' · ');
  if (!baseline.current && cameraReady) status = 'Look straight at the screen…';

  return {
    attachVideo, startCamera, startScreen, begin, stopAll,
    cameraReady, screenReady, modelReady, modelError, calibrated,
    status, clear, heard, alert, flags, active,
  };
}
