# Integration audit

> Update: the current repository now includes `fingerspelling/` and its alphabet classifier and Hand Landmarker assets. The older findings below predate their arrival. The FastAPI integration now uses this independent 128-dimensional fingerspelling pipeline; no 228-dimensional Holistic features are supplied to it. The pinned fallback loaded with Python 3.11 and scikit-learn 1.6.1. Browser-recorded signed-letter inference remains unverified. The native Windows `0xC0000008` occurred in sandboxed API tests inside MediaPipe; four subsequent runs outside the sandbox exited 0, which does not prove the underlying cause or guarantee deployment stability.

## Confirmed findings

- `backend/main.py`, `/recognize`: legacy image endpoint only reports receipt; it does not perform recognition. The separate `/recognize/video` route extracts landmarks and reports model readiness.
- `frontend/src/services/translationService.js`: the previous conflict markers were removed and the resolved file staged. The service now uploads a clip to the video endpoint.
- `backend/extraction.py`: the notebook's landmarker output has 228 float32 values per frame: 63 left, 63 right, 99 pose, then three presence flags. A blank VP8 clip produced a finite 10-by-228 array with zero presence indicators. This is landmark detection, not letter inference.
- No trained letter classifier, vocabulary mapping or temporal decoder was found among the repository files and model artifacts searched. The supplied Holistic Landmarker is a detector, not an alphabet classifier.
- `backend/test_video.py`: all five tests report passing, but process shutdown intermittently fails with Windows `0xC0000008` (invalid handle). A MediaPipe initialization and single-frame detection exited cleanly. Removing the overlapping OpenCV distributions did not eliminate the failure: four complete test runs produced three invalid-handle exits and one clean exit. The precise native cause remains unverified.
- In the in-app browser, Start Camera remained on the permission-request state with no visible permission prompt. Stop Camera returned to idle. Real webcam recording and upload are not verified.

## Risks and unverified assumptions

- `backend/extraction.py` uses frame index and nominal FPS for timestamps and duration, matching the notebook. Browser WebM may be variable frame rate or report misleading nominal FPS; actual browser recordings need verification. The four-byte EBML signature alone does not distinguish WebM from all Matroska files.
- `frontend/src/hooks/useWebcam.js`: recorder cancellation, track loss, asynchronous errors, timing and resource cleanup have not been tested on real camera hardware. Backend codec compatibility with browser VP9 and VP8 recordings is not established.
- `backend/main.py`: temporary files are deleted in a `finally` block, but upload parser buffering and concurrent requests can still consume resources. There is no authentication or rate limiting; the development service is not production hardened.
- The classifier's input ordering, orientation, normalization, confidence calibration, alphabet vocabulary and handling of dynamic letters are unknown. No letter segmentation, spacing or reliable unknown-sign detection is implemented.
- The frontend displays generic recognition language in several pages, and its processing state currently implies inference is running even though a classifier is absent.

## Work needed

Run the application in a browser with an accessible webcam and permission prompt, submit a clip with visible hands, verify the backend response and landmarks, investigate the native process exit and test variable-rate, long, malformed and VP9 clips. Evaluate labelled multi-signer letter data using signer-separated splits before proposing and obtaining approval for a classifier and temporal decoder.

## Follow-up results

Five fresh `import extraction` processes exited 0. A later complete run of the expanded suite reported 9 passed and exited 0; earlier repeated extraction runs exited 0, while earlier full runs intermittently exited `0xC0000008`. This does not establish a fix or a single responsible native component. Generated VP8 and VP9 clips decoded at the nominal test frame rate; these were not browser-generated clips and do not validate variable frame timing. Mocked endpoint tests verify temporary file removal after repeated requests and an extraction error.

Three further expanded-suite invocations each reported 9 passed; their process exit codes were 0, `0xC0000008`, and 0. The intermittent shutdown error remains unresolved. `AUDIT(1).md` was not found in the workspace or its parent project directory; this audit was used as the available continuation.

For a hands-visible check on the local machine: start `backend\.venv\Scripts\python -m uvicorn main:app --host 127.0.0.1 --port 8000` from the backend directory and `npm run dev -- --host 127.0.0.1` from frontend. Open `http://127.0.0.1:5173/translator` in a browser with webcam access, allow camera permission, start the camera, start recording, hold both hands inside the preview for several seconds, stop recording, preview, and submit. A `model_unavailable` response is returned only after extraction reports at least one detected hand. If permission is missing, check the browser site permission and Windows camera privacy settings; do not assume camera access. A successful UI message still does not establish classifier accuracy.
