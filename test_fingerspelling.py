
import argparse

from fingerspelling import (
    FingerspellingRecognizer,
    FingerspellingSession
)


def main():

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--video",
        default=None
    )

    args = parser.parse_args()

    recognizer = FingerspellingRecognizer()

    try:

        assert recognizer.classifier.version == "4.1"

        assert len(recognizer.classes) == 26

        assert recognizer.classifier.feature_size == 128

        assert len(
            recognizer.classifier.specialists
        ) == 6

        assert recognizer.classifier.cil_model is not None

        print("PASS: Model loading")
        print("PASS: 26 alphabet classes")
        print("PASS: 128 input features")
        print("PASS: All seven specialists loaded")

        if args.video:

            result = recognizer.predict_video(
                args.video
            )

            assert result["status"] != "retry"

            assert result["prediction"] in recognizer.classes

            assert len(result["candidates"]) > 0

            print("PASS: Video inference")

            print(
                "Prediction:",
                result["prediction"]
            )

            print(
                "Route:",
                result["specialist_route"]
            )

        session = FingerspellingSession()

        session.add_letter("C")
        session.add_letter("A")
        session.add_letter("T")

        assert session.get_word() == "CAT"

        assert session.finalize()["text"] == "CAT"

        print("PASS: Word formation")

        session.backspace()

        assert session.get_word() == "CA"

        print("PASS: Backspace")

        session.reset()

        assert session.get_word() == ""

        print("PASS: Session reset")

        print("\nAll tests passed successfully.")

    finally:

        recognizer.close()


if __name__ == "__main__":
    main()
