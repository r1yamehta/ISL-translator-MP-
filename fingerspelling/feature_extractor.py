
from pathlib import Path

import cv2
import numpy as np
import mediapipe as mp

from mediapipe.tasks import python
from mediapipe.tasks.python import vision


class FeatureExtractor:

    def __init__(self, model_path=None):

        if model_path is None:
            model_path = (
                Path(__file__).resolve().parent
                / "models"
                / "hand_landmarker.task"
            )

        options = vision.HandLandmarkerOptions(
            base_options=python.BaseOptions(
                model_asset_path=str(model_path)
            ),
            running_mode=vision.RunningMode.IMAGE,
            num_hands=2,
            min_hand_detection_confidence=0.5,
            min_hand_presence_confidence=0.5
        )

        self.detector = (
            vision.HandLandmarker.create_from_options(options)
        )

    def extract(self, image):

        if image is None:
            return None

        height, width = image.shape[:2]

        rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)

        mp_image = mp.Image(
            image_format=mp.ImageFormat.SRGB,
            data=np.ascontiguousarray(rgb)
        )

        result = self.detector.detect(mp_image)

        if not result.hand_landmarks:
            return None

        hands = {}

        for i, landmarks in enumerate(result.hand_landmarks):

            side = result.handedness[i][0].category_name

            points = np.array([
                [
                    lm.x * width,
                    lm.y * height,
                    lm.z * width
                ]
                for lm in landmarks
            ], dtype=np.float32)

            if side in hands:
                return None

            hands[side] = points

        wrists = np.array([
            points[0, :2]
            for points in hands.values()
        ])

        origin = wrists.mean(axis=0)

        scales = [
            np.linalg.norm(
                points[9, :2] - points[0, :2]
            )
            for points in hands.values()
        ]

        scale = max(scales)

        if scale < 1e-6:
            return None

        features = []
        presence = []

        for side in ["Left", "Right"]:

            if side in hands:

                points = hands[side].copy()

                points[:, :2] -= origin
                points[:, 2] -= points[0, 2]

                points /= scale

                features.extend(points.flatten())
                presence.append(1.0)

            else:

                features.extend(np.zeros(63))
                presence.append(0.0)

        features.extend(presence)

        features = np.array(
            features,
            dtype=np.float32
        )

        if not np.all(np.isfinite(features)):
            return None

        return features

    def close(self):
        self.detector.close()
