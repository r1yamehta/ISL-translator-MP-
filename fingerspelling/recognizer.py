
from pathlib import Path

import cv2
import numpy as np

from .feature_extractor import FeatureExtractor
from .hierarchical_classifier import HierarchicalClassifier


class FingerspellingRecognizer:

    def __init__(self, model_path=None):

        if model_path is None:

            model_path = (
                Path(__file__).resolve().parent
                / "models"
                / "hierarchical_v4_1.joblib"
            )

        self.classifier = HierarchicalClassifier(
            model_path
        )

        self.model = self.classifier.main_model

        self.classes = self.classifier.classes

        self.extractor = FeatureExtractor()

    def predict_video(
        self,
        video_path,
        sample_every=3
    ):

        if sample_every < 1:
            raise ValueError(
                "sample_every must be positive"
            )

        cap = cv2.VideoCapture(
            str(video_path)
        )

        if not cap.isOpened():

            cap.release()

            raise ValueError(
                "Unable to open video"
            )

        frame_index = 0
        sampled_frames = 0

        features_list = []

        try:

            while True:

                ret, frame = cap.read()

                if not ret:
                    break

                if frame_index % sample_every == 0:

                    sampled_frames += 1

                    features = self.extractor.extract(
                        frame
                    )

                    if features is not None:

                        features_list.append(
                            features
                        )

                frame_index += 1

        finally:

            cap.release()

        valid_frames = len(features_list)

        detection_rate = (
            valid_frames / sampled_frames * 100
            if sampled_frames > 0
            else 0.0
        )

        if valid_frames < 5 or detection_rate < 50:

            return {
                "status": "retry",

                "reason": (
                    "Insufficient valid hand landmarks"
                ),

                "prediction": None,

                "candidates": [],

                "total_frames": frame_index,

                "sampled_frames": sampled_frames,

                "valid_frames": valid_frames,

                "detection_rate": round(
                    detection_rate, 2
                )
            }

        X = np.asarray(
            features_list,
            dtype=np.float32
        )

        result = self.classifier.predict(X)

        if (
            result["prediction_changed"]
            or result["specialist_route"] == "conflict"
        ):

            status = "confirmation_required"

        elif (
            result["confidence"] >= 60
            and result["frame_agreement"] >= 75
        ):

            status = "high_confidence"

        else:

            status = "confirmation_required"

        result.update({
            "status": status,

            "total_frames": frame_index,

            "sampled_frames": sampled_frames,

            "valid_frames": valid_frames,

            "detection_rate": round(
                detection_rate,
                2
            ),

            "model_version": self.classifier.version
        })

        return result

    def close(self):

        self.extractor.close()
