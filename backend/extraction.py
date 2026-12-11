"""Video landmark extraction based on ISL_Webcam_Extraction.ipynb."""
import math
import os
from pathlib import Path

import cv2
import mediapipe as mp
import numpy as np
from mediapipe.tasks.python import vision

MAX_SECONDS = 30


class VideoError(Exception):
    pass


class ExtractionUnavailable(Exception):
    pass


def landmarks(items, count):
    if len(items) != count:
        return np.zeros(count * 3, dtype=np.float32), 0
    values = np.asarray([[p.x, p.y, p.z] for p in items], dtype=np.float32).flatten()
    if not np.isfinite(values).all():
        raise VideoError('Non-finite landmarks returned by MediaPipe')
    return values, 1


def extract_video_features(path):
    model_path = os.environ.get('HOLISTIC_MODEL_PATH', str(Path(__file__).with_name('holistic_landmarker.task')))
    if not os.path.isfile(model_path):
        raise ExtractionUnavailable('MediaPipe holistic model asset is unavailable; set HOLISTIC_MODEL_PATH.')
    cap = cv2.VideoCapture(path)
    if not cap.isOpened():
        cap.release()
        raise VideoError('Video could not be decoded')
    try:
        fps = cap.get(cv2.CAP_PROP_FPS)
        if not math.isfinite(fps) or fps <= 0:
            raise VideoError('Video has invalid frame rate')
        options = vision.HolisticLandmarkerOptions(
            base_options=mp.tasks.BaseOptions(model_asset_path=model_path),
            running_mode=vision.RunningMode.VIDEO,
            min_face_detection_confidence=0.5, min_pose_detection_confidence=0.5,
        )
        rows = []
        previous_timestamp = -1
        with vision.HolisticLandmarker.create_from_options(options) as landmarker:
            while True:
                ok, frame = cap.read()
                if not ok:
                    break
                if len(rows) / fps > MAX_SECONDS:
                    raise VideoError('Video exceeds 30 seconds')
                timestamp = max(int(len(rows) * 1000 / fps), previous_timestamp + 1)
                image = mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
                result = landmarker.detect_for_video(image, timestamp)
                left, lp = landmarks(result.left_hand_landmarks, 21)
                right, rp = landmarks(result.right_hand_landmarks, 21)
                pose, pp = landmarks(result.pose_landmarks, 33)
                rows.append(np.concatenate((left, right, pose, [lp, rp, pp])).astype(np.float32))
                previous_timestamp = timestamp
        if not rows:
            raise VideoError('Video contains no decodable frames')
        features = np.stack(rows)
        return features, fps
    finally:
        cap.release()
