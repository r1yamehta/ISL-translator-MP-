# Letter recogniser proposal — approval required

No dataset has been downloaded or selected and no recogniser has been trained.

## Candidate sources

- [RealSign ISL fingerspelling images](https://github.com/RealSign62/RealSign-Indian-Sign-Language-Dataset): 26 alphabet classes and four signers; the repository states CC0-1.0. Its image split is not established to be signer-independent. Verify signer IDs, consent, licence provenance, and duplicates before use. Static images do not establish motion or transition coverage.
- [Multimodal ISL alphabet dataset](https://data.mendeley.com/datasets/2tj6c7pzfk/2): 26 English-letter classes among 79 static classes, four participants, 1,425 unique captures and explicitly duplicated images. The [NLM catalogue](https://datasetcatalog.nlm.nih.gov/dataset?q=0003232735) reports CC BY 4.0; verify the actual dataset's licence and provenance before use. Its skeletal overlays are images, not demonstrated to be the 228 numerical features produced here.
- [ISLAN](https://data.mendeley.com/datasets/rc349j45m5/1): reports 700 images and 24 videos covering alphanumeric signs. Small size, video/class coverage and signer identifiers need investigation; the page describes research access but exact rights and consent must be verified.

All of these are candidates only. A consented multi-signer recording effort with varied cameras, lighting, backgrounds, repeated letters, transitions, non-sign gestures and movement variants may be necessary to evaluate the actual intended use. Obtain explicit data-collection approval and consent before collecting.

## Representation and evaluation

For each candidate, verify whether original RGB images contain enough of both hands and pose for the current backend extractor. Re-extract features with the exact MediaPipe asset/version and compare coordinate orientation, left/right convention, missing landmarks and normalization; do not infer compatibility from landmark overlays. Preserve signer and original-capture identifiers. Deduplicate before partitioning, and split by signer before augmentation; no signer or original capture may cross training, calibration and held-out test sets. Four signers is too small for strong generalization claims.

Compare a simple static landmark classifier (for example, a regularized linear classifier or small MLP) with an image baseline only after representation and data approval. Sequence models require genuinely temporal labelled data; static frames cannot demonstrate dynamic signs, repeated letters, segmentation, or word boundaries. Evaluate per-class performance, signer-level variance, confusion matrices, coverage, rejection on held-out non-sign/unknown examples, and latency; calibrate any rejection rule using held-out data and report uncertainty. Release preprocessing, class mapping, versioned weights and reproducible evaluation along with limitations.

## Decisions for approval

1. Which source, if any, may be obtained after rights, signer metadata and coverage are verified; alternatively approve a consented collection protocol.
2. Which static or temporal input representation and model family to evaluate, with an explicit list of supported classes.
3. Which temporal segmentation and repeated-letter/word-boundary interaction to implement after the recogniser and data are understood; no choice has been made.
4. What calibrated rejection policy and evidence are acceptable before showing recognised letters.
