import os
from types import SimpleNamespace

import cv2
import numpy as np
import pytest
from fastapi.testclient import TestClient
import main


@pytest.fixture(scope='module')
def client():
    # Route tests deliberately replace the model; real model loading is tested separately.
    with TestClient(main.app) as test_client:
        yield test_client


def test_upload_rejections(client):
    assert client.post('/recognize/video', files={'video': ('x.webm', b'', 'video/webm')}).status_code == 400
    assert client.post('/recognize/video', files={'video': ('x.mp4', b'x', 'video/mp4')}).status_code == 415
    assert client.post('/recognize/video', files={'video': ('x.webm', b'invalid', 'video/webm')}).status_code == 415
    assert client.post('/recognize/video', files={'video': ('x.webm', b'x' * (25 * 1024 * 1024 + 1), 'video/webm')}).status_code == 413


def test_model_unavailable(client):
    previous = main.app.state.recognizer
    main.app.state.recognizer = None
    try:
        response = client.post('/recognize/video', files={'video': ('x.webm', b'\x1a\x45\xdf\xa3fake', 'video/webm')})
        assert response.status_code == 503
        assert response.json()['status'] == 'model_unavailable'
    finally:
        main.app.state.recognizer = previous


def test_valid_webm_dispatch_and_cleanup(client, tmp_path):
    path = str(tmp_path / 'sample.webm')
    writer = cv2.VideoWriter(path, cv2.VideoWriter_fourcc(*'VP80'), 10, (128, 96))
    assert writer.isOpened()
    for _ in range(10):
        writer.write(np.zeros((96, 128, 3), dtype=np.uint8))
    writer.release()
    paths = []
    def predict(video_path):
        assert os.path.exists(video_path)
        paths.append(video_path)
        return {'status': 'confirmation_required', 'prediction': 'A', 'confidence': 52.0, 'candidates': [{'letter': 'A', 'confidence': 52.0}]}
    previous = main.app.state.recognizer
    main.app.state.recognizer = SimpleNamespace(predict_video=predict)
    try:
        with open(path, 'rb') as sample:
            response = client.post('/recognize/video', files={'video': ('x.webm', sample, 'video/webm')})
        assert response.status_code == 200
        assert response.json()['prediction'] == 'A'
        assert len(paths) == 1 and not os.path.exists(paths[0])
    finally:
        main.app.state.recognizer = previous


def test_corrupt_container(client):
    if main.app.state.recognizer is None:
        pytest.skip('Model unavailable')
    response = client.post('/recognize/video', files={'video': ('x.webm', b'\x1a\x45\xdf\xa3garbage', 'video/webm')})
    assert response.status_code == 400


def test_real_model_retries_blank_clip(client, tmp_path):
    if main.app.state.recognizer is None:
        pytest.skip('Model unavailable')
    path = str(tmp_path / 'blank.webm')
    writer = cv2.VideoWriter(path, cv2.VideoWriter_fourcc(*'VP80'), 10, (128, 96))
    assert writer.isOpened()
    for _ in range(20):
        writer.write(np.zeros((96, 128, 3), dtype=np.uint8))
    writer.release()
    with open(path, 'rb') as sample:
        response = client.post('/recognize/video', files={'video': ('blank.webm', sample, 'video/webm')})
    assert response.status_code == 200
    assert response.json()['status'] == 'retry'
    assert response.json()['prediction'] is None
