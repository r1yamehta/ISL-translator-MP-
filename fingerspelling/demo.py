
import argparse
import json

from .recognizer import FingerspellingRecognizer
from .session import FingerspellingSession


def main():

    parser = argparse.ArgumentParser(
        description="ISL Fingerspelling Recognition V4.1"
    )

    parser.add_argument(
        "videos",
        nargs="+",
        help="Video paths in spelling order"
    )

    args = parser.parse_args()

    recognizer = FingerspellingRecognizer()
    session = FingerspellingSession()

    try:

        for video_path in args.videos:

            print("\nProcessing:", video_path)

            result = recognizer.predict_video(video_path)

            if result["status"] == "retry":

                print("Insufficient valid hand landmarks.")
                print("Please record the sign again.")
                return

            print("Prediction:", result["prediction"])
            print("Base prediction:", result["base_prediction"])
            print("Main model score:", result["confidence"])
            print("Specialist route:", result["specialist_route"])
            print("Status:", result["status"])
            print("Detection rate:", result["detection_rate"])

            if result["specialist_scores"]:

                print("\nSpecialist scores:")

                for specialist in result["specialist_scores"]:

                    print(
                        specialist["name"],
                        specialist["prediction"],
                        specialist["confidence"]
                    )

            print("\nCandidates (main model scores):")

            for candidate in result["candidates"]:

                print(
                    candidate["letter"],
                    candidate["confidence"]
                )

            while True:

                selected = input(
                    "Confirm or correct letter "
                    "(/retry to cancel): "
                ).strip().upper()

                if selected == "/RETRY":

                    print("Session cancelled.")
                    return

                if not selected:
                    selected = result["prediction"]

                try:

                    session.add_letter(selected)
                    break

                except ValueError:

                    print("Enter a valid letter from A-Z.")

            print("Current word:", session.get_word())

        print("\nFinal output:")

        print(
            json.dumps(
                session.finalize(),
                indent=4
            )
        )

    finally:

        recognizer.close()


if __name__ == "__main__":
    main()
