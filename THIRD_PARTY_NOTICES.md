# Third-party notices

Training Scheduler uses the following open-source software and AI models. Each one keeps its own licence, and none of them requires this project to be released under a particular licence.

## AI models (downloaded by the browser at exam time, not stored in this repository)

| Model | Used for | Source | Licence |
|-------|----------|--------|---------|
| MediaPipe Face Landmarker | Head direction, missing face, extra faces, mouth movement | Google, `storage.googleapis.com/mediapipe-models` | Apache-2.0 |
| EfficientDet-Lite0 (MediaPipe Object Detector) | Phone, extra person, book, laptop | Google, `storage.googleapis.com/mediapipe-models` | Apache-2.0 |
| YAMNet (MediaPipe Audio Classifier) | Detecting speech | Google, `storage.googleapis.com/mediapipe-models` | Apache-2.0 |
| D-FINE small, Objects365 (ONNX export) | Headphones, earphones, phone | `huggingface.co/onnx-community/dfine_s_obj365-ONNX`, based on D-FINE by Peterande et al. | Apache-2.0 (as listed on the model card) |

## Libraries

### Frontend
| Package | Licence |
|---------|---------|
| React, React DOM | MIT |
| React Router | MIT |
| Create React App (react-scripts) | MIT |
| @mediapipe/tasks-vision, @mediapipe/tasks-audio | Apache-2.0 |
| onnxruntime-web | MIT |

The files in `frontend/public/mediapipe`, `frontend/public/mediapipe-audio` and `frontend/public/ort` (the MediaPipe browser bundles `vision_bundle.mjs` and `audio_bundle.mjs`, and the WebAssembly files) are copied unchanged from the `@mediapipe/tasks-vision`, `@mediapipe/tasks-audio` and `onnxruntime-web` packages. They keep their licences (Apache-2.0 and MIT); the MediaPipe folders include their `LICENSE` and `NOTICE` files. If you upgrade those packages, copy the matching files again.

### Backend
| Library | Licence |
|---------|---------|
| Spring Boot, Spring Framework, Spring Security, Spring Data JPA | Apache-2.0 |
| Hibernate ORM | Apache-2.0 |
| Jackson | Apache-2.0 |
| Nimbus JOSE + JWT | Apache-2.0 |
| PostgreSQL JDBC driver | BSD-2-Clause |
| Jakarta Mail API, Jakarta Activation API, Eclipse Angus Mail and Activation (password-reset email) | EDL-1.0 (BSD-3-Clause), chosen from their EPL-2.0 / GPL-2.0-with-CPE / EDL-1.0 options |
| H2 Database (tests only) | MPL-2.0 / EPL-1.0 |
| JUnit 5, AssertJ (tests only) | EPL-2.0 / Apache-2.0 |

Apache-2.0 asks that redistributions keep the licence and any NOTICE files of the original work. The packages above include theirs inside `node_modules` and the Maven artifacts.
