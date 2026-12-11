
# ISL Fingerspelling Recognition V4.1

## Overview

An isolated Indian Sign Language alphabet recognition module
designed as a fallback component for a continuous ISL
sign-to-text translation system.

The module recognizes individual alphabet video clips and
combines user-confirmed letters into words.

## Architecture

- MediaPipe Hand Landmarker for feature extraction
- 128-dimensional normalized landmark features
- Random Forest for primary 26-class classification
- Seven specialist classifiers for confusing alphabets
- Adaptive confidence-based and margin-based routing
- Frame-level probability aggregation
- User confirmation and correction mechanism

### Specialist Classifiers

| Group | Algorithm | Alphabets |
|---|---|---|
| BZ | Random Forest | B, Z |
| PQ | Random Forest | P, Q |
| VYW | Random Forest | V, Y, W |
| OS | Random Forest | O, S |
| MNWH | SVM | M, N, W, H |
| EJFX | SVM | E, J, F, X |
| CIL | SVM | C, I, L |

## Dataset

RealSign Indian Sign Language Dataset:

https://github.com/RealSign62/RealSign-Indian-Sign-Language-Dataset

The main classifier was trained using 15,598 successfully
extracted training samples and 15,598 augmented samples.

## Performance

| Metric | Result |
|---|---|
| Validation accuracy | 93.83% |
| Test classification accuracy | 96.77% |
| Test macro F1-score | 0.9627 |
| End-to-end test accuracy | 82.92% |
| Custom development video accuracy | 83.33% |
| Custom video candidate coverage | 6/6 |
| Model size | 31.15 MB |

Classification accuracy excludes samples where landmark
extraction failed.

End-to-end accuracy includes extraction failures.

Custom videos were used during development and do not
constitute an independent real-world test set.

## Installation

Python 3.12 is recommended for Windows deployment.

Create a virtual environment:

    python -m venv .venv

Activate it on Windows PowerShell:

    .\.venv\Scripts\Activate.ps1

Install dependencies:

    python -m pip install -r requirements.txt

Verify dependencies:

    python -m pip check

## Standalone Testing

    python test_fingerspelling.py

Test using a video:

    python test_fingerspelling.py --video A-vid.mp4

## Interactive Demo

    python -m fingerspelling.demo C-vid.mp4 A-vid.mp4 T-vid.mp4

Each video should contain one alphabet.

Press Enter to accept a prediction or type the correct letter.

## Application Integration

    from fingerspelling import (
        FingerspellingRecognizer,
        FingerspellingSession
    )

    recognizer = FingerspellingRecognizer()
    session = FingerspellingSession()

    result = recognizer.predict_video("A-vid.mp4")

    print(result)

    # After explicit user confirmation:
    session.add_letter("A")

    print(session.get_word())
    print(session.finalize())

    recognizer.close()

Initialize the recognizer once and reuse it for subsequent
video predictions. Maintain a separate session for each user.

## Recognition Status

- high_confidence: Main classifier meets the configured
  confidence and frame-agreement thresholds.
- confirmation_required: Uncertain prediction, specialist
  override or routing conflict.
- retry: Insufficient valid landmark features.

All letters require explicit confirmation in the supplied demo.

## Response Fields

- prediction: Final predicted alphabet
- base_prediction: Main classifier prediction
- confidence: Main classifier score for the final prediction
- base_confidence: Main classifier score for its own prediction
- specialist_route: Activated specialist or routing outcome
- specialist_scores: Conditional specialist scores
- prediction_changed: Whether refinement changed the prediction
- frame_agreement: Main classifier frame agreement with the
  final prediction
- detection_rate: Percentage of sampled frames with valid features
- candidates: Suggested alphabets with main classifier scores
- status: Recognition status

Scores are not calibrated probabilities of real-world correctness.
Specialist scores must not be directly compared with main
classifier scores.

## Integration With Continuous ISL Translation

The main continuous recognition model and fingerspelling
recognizer operate independently.

When a word cannot be recognized, the application may request
the user to fingerspell the intended word.

The fingerspelling module requires raw alphabet video clips,
rather than the continuous model's extracted feature arrays.

Confirmed letters are accumulated into a word.

Example final output:

    {
        "source": "fingerspelling",
        "text": "CAT",
        "status": "confirmed"
    }

The confirmed word can then be passed to the translation
or NLP layer.

## Limitations

- Requires one alphabet per video clip.
- Does not automatically segment continuous fingerspelling.
- Cannot translate arbitrary unknown ordinary signs.
- Sensitive to signing orientation and handedness.
- Dependent on successful hand landmark extraction.
- Limited independent evaluation across different signers.
- Routing thresholds were selected experimentally.
- User confirmation may be necessary for incorrect predictions.

## Future Improvements

- Orientation-invariant feature representation
- Additional signer-independent evaluation
- Continuous fingerspelling segmentation
- Improved confidence calibration
- Real-time webcam integration

## Usage and Distribution

This package is intended for the college mini-project.
Review the dataset and third-party model licenses before
public redistribution.
