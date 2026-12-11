"""FastAPI endpoint for isolated fingerspelling clips."""
import logging
import math
import os
import sys
import tempfile
from contextlib import asynccontextmanager
from pathlib import Path
from threading import Lock

from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.concurrency import run_in_threadpool

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
logger = logging.getLogger(__name__)
inference_lock = Lock()


@asynccontextmanager
async def lifespan(app):
    app.state.recognizer = None
    try:
        from importlib.metadata import version
        if version('scikit-learn') != '1.6.1':
            raise RuntimeError('Model requires scikit-learn 1.6.1')
        from fingerspelling import FingerspellingRecognizer
        app.state.recognizer = FingerspellingRecognizer()
    except Exception:
        logger.exception('Fingerspelling model initialization failed')
    yield
    if app.state.recognizer is not None:
        app.state.recognizer.close()


app = FastAPI(title='ISL Fingerspelling API', lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=['http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:5173', 'http://127.0.0.1:5173'], allow_credentials=True, allow_methods=['*'], allow_headers=['*'])


@app.get('/')
def home():
    return {'message': 'ISL backend is running'}


@app.get('/health')
def health_check():
    return {'status': 'success', 'recognition_model_ready': getattr(app.state, 'recognizer', None) is not None}


def validate_and_predict(path, recognizer):
    import cv2
    cap = cv2.VideoCapture(path)
    if not cap.isOpened():
        cap.release()
        raise ValueError('Unable to decode video')
    try:
        fps = cap.get(cv2.CAP_PROP_FPS)
        if not math.isfinite(fps) or fps <= 0:
            raise ValueError('Video frame rate is unavailable')
        frames = 0
        while True:
            ok, frame = cap.read()
            if not ok:
                break
            frames += 1
            if frame.shape[0] * frame.shape[1] > 3840 * 2160 or frames > 2000:
                raise ValueError('Video exceeds processing limits')
            timestamp = cap.get(cv2.CAP_PROP_POS_MSEC)
            if (math.isfinite(timestamp) and timestamp > 30500) or frames / fps > 30.5:
                raise ValueError('Video exceeds 30 seconds')
        if not frames:
            raise ValueError('Video contains no decodable frames')
    finally:
        cap.release()
    # The detector is mutable and its concurrency guarantees are not established.
    with inference_lock:
        return recognizer.predict_video(path)


@app.post('/recognize/video')
async def recognize_video(video: UploadFile = File(...)):
    path = None
    try:
        if (video.content_type or '').split(';')[0].lower() != 'video/webm':
            return JSONResponse(status_code=415, content={'status': 'unsupported_format', 'message': 'A WebM video is required.'})
        with tempfile.NamedTemporaryFile(suffix='.webm', delete=False) as temp:
            path = temp.name
            size = 0
            while chunk := await video.read(1024 * 1024):
                size += len(chunk)
                if size > 25 * 1024 * 1024:
                    return JSONResponse(status_code=413, content={'status': 'too_large', 'message': 'Video exceeds 25 MiB.'})
                temp.write(chunk)
        if not size:
            return JSONResponse(status_code=400, content={'status': 'invalid_video', 'message': 'Video is empty.'})
        with open(path, 'rb') as source:
            if source.read(4) != b'\x1a\x45\xdf\xa3':
                return JSONResponse(status_code=415, content={'status': 'unsupported_format', 'message': 'Invalid WebM container.'})
        recognizer = getattr(app.state, 'recognizer', None)
        if recognizer is None:
            return JSONResponse(status_code=503, content={'status': 'model_unavailable', 'message': 'Fingerspelling model is unavailable.'})
        try:
            result = await run_in_threadpool(validate_and_predict, path, recognizer)
        except ValueError as error:
            return JSONResponse(status_code=400, content={'status': 'invalid_video', 'message': str(error)})
        except Exception:
            logger.exception('Fingerspelling inference failed')
            return JSONResponse(status_code=500, content={'status': 'inference_error', 'message': 'Recognition failed. Please retry.'})
        return result
    finally:
        await video.close()
        if path and os.path.exists(path):
            os.unlink(path)
