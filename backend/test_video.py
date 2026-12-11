from fastapi.testclient import TestClient
import pytest
from main import app

client = TestClient(app)


def test_health_reports_model_not_ready():
    assert client.get('/health').json()['recognition_model_ready'] is False


def test_empty_and_wrong_format():
    assert client.post('/recognize/video', files={'video': ('x.webm', b'', 'video/webm')}).json()['status'] == 'invalid_video'
    assert client.post('/recognize/video', files={'video': ('x.mp4', b'abc', 'video/mp4')}).status_code == 415
    assert client.post('/recognize/video', files={'video': ('x.webm', b'bad', 'video/webm')}).status_code == 415


def test_oversized_upload():
    response = client.post('/recognize/video', files={'video': ('x.webm', b'x' * (25 * 1024 * 1024 + 1), 'video/webm')})
    assert response.status_code == 413


def test_corrupt_webm():
    response = client.post('/recognize/video', files={'video': ('x.webm', b'\x1a\x45\xdf\xa3garbage', 'video/webm')})
    # This legacy TestClient does not run lifespan, so no model is initialized.
    assert response.status_code == 503
    assert response.json()['status'] == 'model_unavailable'


def test_real_webm_extraction_and_upload(tmp_path):
    import cv2
    import numpy as np
    from extraction import extract_video_features

    path = str(tmp_path / 'blank.webm')
    writer = cv2.VideoWriter(path, cv2.VideoWriter_fourcc(*'VP80'), 10, (128, 96))
    assert writer.isOpened()
    for _ in range(10):
        writer.write(np.zeros((96, 128, 3), dtype=np.uint8))
    writer.release()
    features, fps = extract_video_features(path)
    assert features.shape == (10, 228)
    assert features.dtype == np.float32
    assert np.isfinite(features).all()
    assert not features[:, -3:].any()
    assert fps == 10
    with open(path, 'rb') as video:
        response = client.post('/recognize/video', files={'video': ('blank.webm', video, 'video/webm')})
    assert response.status_code == 503
    assert response.json()['status'] == 'model_unavailable'


def test_temporary_video_removed_after_repeated_requests(monkeypatch):
    import os
    import numpy as np
    paths = []
    def fake_predict(path, recognizer):
        assert os.path.exists(path)
        paths.append(path)
        return {'status': 'retry', 'prediction': None, 'candidates': []}

    monkeypatch.setattr('main.validate_and_predict', fake_predict)
    monkeypatch.setattr(client.app.state, 'recognizer', object(), raising=False)
    for _ in range(3):
        response = client.post('/recognize/video', files={'video': ('test.webm', b'\x1a\x45\xdf\xa3test', 'video/webm')})
        assert response.status_code == 200
        assert response.json()['status'] == 'retry'
    assert len(set(paths)) == 3
    assert all(not os.path.exists(path) for path in paths)


def test_temporary_video_removed_after_extraction_error(monkeypatch):
    import os
    paths = []
    def fail(path, recognizer):
        paths.append(path)
        raise ValueError('bad video')
    monkeypatch.setattr('main.validate_and_predict', fail)
    monkeypatch.setattr(client.app.state, 'recognizer', object(), raising=False)
    response = client.post('/recognize/video', files={'video': ('test.webm', b'\x1a\x45\xdf\xa3test', 'video/webm')})
    assert response.status_code == 400
    assert len(paths) == 1 and not os.path.exists(paths[0])


@pytest.mark.parametrize('codec', ['VP80', 'VP90'])
def test_opencv_webm_codec_decode(tmp_path, codec):
    import cv2
    import numpy as np
    path = str(tmp_path / f'{codec}.webm')
    writer = cv2.VideoWriter(path, cv2.VideoWriter_fourcc(*codec), 12, (128, 96))
    if not writer.isOpened():
        pytest.skip(f'OpenCV cannot encode {codec} in this environment')
    for _ in range(12):
        writer.write(np.zeros((96, 128, 3), dtype=np.uint8))
    writer.release()
    capture = cv2.VideoCapture(path)
    try:
        assert capture.isOpened()
        assert abs(capture.get(cv2.CAP_PROP_FPS) - 12) < 0.01
        assert sum(1 for _ in iter(lambda: capture.read()[0], False)) == 12
    finally:
        capture.release()
