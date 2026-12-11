
import numpy as np
import joblib


class HierarchicalClassifier:

    def __init__(self, model_path):

        bundle = joblib.load(model_path)

        self.version = bundle["version"]
        self.main_model = bundle["main_model"]
        self.specialists = bundle["specialists"]
        self.groups = bundle["groups"]
        self.configs = bundle["configs"]

        self.cil_model = bundle["cil_model"]
        self.cil_config = bundle["cil_config"]

        self.classes = self.main_model.classes_
        self.feature_size = bundle["feature_size"]

    def predict(self, X):

        # Main classifier probabilities
        frame_probs = self.main_model.predict_proba(X)

        main_probs = frame_probs.mean(axis=0)

        indices = np.argsort(
            -main_probs,
            kind="stable"
        )

        base_prediction = str(
            self.classes[indices[0]]
        )

        base_confidence = float(
            main_probs[indices[0]]
        )

        margin = (
            main_probs[indices[0]]
            - main_probs[indices[1]]
        )

        top3 = self.classes[indices[:3]]

        prediction = base_prediction
        route = "none"

        proposals = []

        # Stage 1: Adaptive specialists
        for name, config in self.configs.items():

            letters = self.groups[name]

            if base_prediction not in letters:
                continue

            strategy = config["strategy"]

            if strategy == "confidence":

                eligible = (
                    base_confidence
                    < config["main_threshold"]
                )

            elif strategy == "margin":

                eligible = (
                    margin
                    < config["margin_threshold"]
                )

            elif strategy == "strict":

                eligible = (
                    np.isin(top3, letters).sum() >= 2
                )

            elif strategy == "relaxed":

                eligible = True

            else:
                raise ValueError("Unknown routing strategy")

            if not eligible:
                continue

            specialist = self.specialists[name]

            probs = specialist.predict_proba(
                X
            ).mean(axis=0)

            index = np.argmax(probs)

            specialist_prediction = str(
                specialist.classes_[index]
            )

            specialist_confidence = float(
                probs[index]
            )

            if (
                specialist_confidence
                < config["specialist_threshold"]
            ):
                continue

            proposals.append({
                "name": name,
                "prediction": specialist_prediction,
                "confidence": specialist_confidence
            })

        # Resolve specialist proposals
        accepted = []

        if proposals:

            proposed_letters = {
                p["prediction"]
                for p in proposals
            }

            if len(proposed_letters) == 1:

                prediction = proposals[0]["prediction"]

                route = "+".join(
                    p["name"]
                    for p in proposals
                )

                accepted = proposals.copy()

            else:

                route = "conflict"

        # Stage 2: Conditional CIL refinement
        cil_letters = self.cil_config["letters"]

        cil_eligible = (
            base_prediction in cil_letters
            and prediction == base_prediction
            and base_confidence
                < self.cil_config["main_threshold"]
            and np.isin(top3, cil_letters).sum()
                >= self.cil_config["min_top3_matches"]
        )

        if cil_eligible:

            cil_probs = self.cil_model.predict_proba(
                X
            ).mean(axis=0)

            index = np.argmax(cil_probs)

            cil_confidence = float(
                cil_probs[index]
            )

            if (
                cil_confidence
                >= self.cil_config["specialist_threshold"]
            ):

                prediction = str(
                    self.cil_model.classes_[index]
                )

                route = "CIL"

                accepted = [{
                    "name": "CIL",
                    "prediction": prediction,
                    "confidence": cil_confidence
                }]

        # Preserve main model's top three candidates
        candidate_indices = indices[:3].tolist()

        final_index = list(
            self.classes
        ).index(prediction)

        if final_index not in candidate_indices:

            candidate_indices.insert(
                0,
                final_index
            )

        candidates = [
            {
                "letter": str(self.classes[i]),
                "confidence": round(
                    float(main_probs[i] * 100),
                    2
                )
            }
            for i in candidate_indices
        ]

        # Put final prediction first
        candidates.sort(
            key=lambda c: c["letter"] != prediction
        )

        frame_predictions = self.classes[
            np.argmax(frame_probs, axis=1)
        ]

        agreement = float(
            np.mean(
                frame_predictions == prediction
            ) * 100
        )

        return {
            "prediction": prediction,

            "confidence": round(
                float(main_probs[final_index] * 100),
                2
            ),

            "base_prediction": base_prediction,

            "base_confidence": round(
                base_confidence * 100,
                2
            ),

            "prediction_changed": (
                prediction != base_prediction
            ),

            "specialist_route": route,

            "specialist_scores": [
                {
                    "name": p["name"],
                    "prediction": p["prediction"],
                    "confidence": round(
                        p["confidence"] * 100,
                        2
                    )
                }
                for p in accepted
            ],

            "frame_agreement": round(
                agreement,
                2
            ),

            "candidates": candidates
        }
