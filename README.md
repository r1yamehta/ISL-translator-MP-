# Real-Time Indian Sign Language (ISL) to Text Translator — Frontend

React frontend for the Real-Time Indian Sign Language (ISL) to Text Translator web application.

## Pages

- **Home (`/`)**: Hero overview, 4-step workflow summary, key features, and quick checklist.
- **Live Translator (`/translator`)**: Webcam recording, one alphabet per clip, user confirmation/correction and local word assembly. This is fingerspelling recognition, not general ISL sentence translation.
- **How It Works (`/how-it-works`)**: Combined guide featuring the **Interactive Signing Guide** (clickable body zones, draggable camera frame box, facial expression switcher) and the **Step-by-Step Manual** (setup steps, framing tips, output panel guide, and camera troubleshooting).

## Getting Started

The fallback assets are in `fingerspelling/models`. Use Python 3.11 or 3.12 and install the backend requirements from the repository root:

```powershell
python -m venv backend\.venv
backend\.venv\Scripts\python -m pip install -r backend\requirements.txt
cd backend
.\.venv\Scripts\python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

The model was saved with scikit-learn 1.6.1; startup refuses another version. The requirements pin the model's NumPy, scikit-learn, joblib and MediaPipe versions. MediaPipe installs OpenCV; do not separately install multiple OpenCV distributions into the same environment. Set `VITE_API_URL` to override the frontend's default `http://127.0.0.1:8000`.

`POST /recognize/video` accepts multipart field `video`, a WebM clip up to 25 MiB and 30 seconds, containing one letter. Successful responses are the existing recognizer's `high_confidence`, `confirmation_required`, or `retry` result with its score, candidates and frame diagnostics. Scores are uncalibrated and all predictions require manual confirmation. Errors use HTTP 400/413/415/500/503 with `status` and `message`. `GET /health` reports model readiness. Uploaded clips are temporary and removed after processing.

The mirror control changes only the live preview. Orientation and handedness affect the existing model; test both for your use. A missing hand, an unsupported sign or a model error can require a retry; the fallback does not establish reliable unknown-sign detection. No letters are automatically appended, and no word boundaries or sentence translations are inferred.

```bash
cd frontend
npm install
npm run dev
```

To create a production build:

```bash
cd frontend
npm run build
```
