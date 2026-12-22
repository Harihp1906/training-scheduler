import * as ort from 'onnxruntime-web/wasm';

// Headset / earphone / phone detector for the proctored exam.
// Model: D-FINE small trained on Objects365 (Apache-2.0), converted to ONNX by Hugging Face's
// onnx-community, run in the browser with onnxruntime-web (MIT). Nothing leaves the device.

ort.env.wasm.wasmPaths = `${process.env.PUBLIC_URL}/ort/`;
ort.env.wasm.numThreads = 1; // threads need cross-origin isolation, which this site doesn't use

const MODEL_URL =
  'https://huggingface.co/onnx-community/dfine_s_obj365-ONNX/resolve/main/onnx/model_quantized.onnx';
const SIZE = 416; // the model accepts any size; 416 keeps it quick on laptops

// Objects365 class ids (from the model's config.json) and the score needed to count.
const CLASSES = {
  headphones: { id: 126, min: 0.45 }, // "Head Phone"
  earphones: { id: 208, min: 0.4 },   // "earphone"
  phone: { id: 62, min: 0.5 },        // "Cell Phone"
};
const NUM_CLASSES = 366;

const sigmoid = (x) => 1 / (1 + Math.exp(-x));

export async function createGearDetector() {
  const session = await ort.InferenceSession.create(MODEL_URL, { executionProviders: ['wasm'] });
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const pixels = new Float32Array(3 * SIZE * SIZE);

  // Returns the best score for each class, e.g. { headphones: 0.82, earphones: 0.03, phone: 0.1 }.
  async function detect(video) {
    // Same preprocessing as the model's image processor: stretch to SIZE x SIZE, RGB scaled to 0..1.
    ctx.drawImage(video, 0, 0, SIZE, SIZE);
    const { data } = ctx.getImageData(0, 0, SIZE, SIZE);
    const n = SIZE * SIZE;
    for (let i = 0; i < n; i++) {
      pixels[i] = data[i * 4] / 255;
      pixels[n + i] = data[i * 4 + 1] / 255;
      pixels[2 * n + i] = data[i * 4 + 2] / 255;
    }
    const output = await session.run({ pixel_values: new ort.Tensor('float32', pixels, [1, 3, SIZE, SIZE]) });
    const logits = output.logits.data; // 300 queries x 366 classes
    const queries = logits.length / NUM_CLASSES;
    const scores = {};
    Object.entries(CLASSES).forEach(([name, { id }]) => {
      let best = -Infinity;
      for (let q = 0; q < queries; q++) best = Math.max(best, logits[q * NUM_CLASSES + id]);
      scores[name] = sigmoid(best);
    });
    return scores;
  }

  const found = (scores) => Object.keys(CLASSES).filter((k) => scores[k] >= CLASSES[k].min);

  return { detect, found, close: () => session.release() };
}
