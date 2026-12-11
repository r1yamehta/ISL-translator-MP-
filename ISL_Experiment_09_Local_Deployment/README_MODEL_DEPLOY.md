# Deployment
Install numpy and torch in the backend environment. Load PhraseRecognizer once at startup. Use predict_raw(raw_array) on the raw (T,228) extractor output, not normalized data. Reject empty/no-hand clips; confidence is uncalibrated. This is a 38-class closed-vocabulary experimental model.
