import { CAMERA_STATUS } from '../hooks/useWebcam';
import {
  AlertIcon,
  CameraIcon,
  CaptureIcon,
  StopCircleIcon,
  TrashIcon,
} from './Icons';
import StatusBadge from './StatusBadge';

const CAMERA_BADGE_MAP = {
  [CAMERA_STATUS.IDLE]: { variant: 'neutral', label: 'Camera Off' },
  [CAMERA_STATUS.REQUESTING]: { variant: 'info', label: 'Requesting Permission…' },
  [CAMERA_STATUS.ACTIVE]: { variant: 'success', label: 'Camera Active' },
  [CAMERA_STATUS.DENIED]: { variant: 'error', label: 'Permission Denied' },
  [CAMERA_STATUS.UNAVAILABLE]: { variant: 'error', label: 'Camera Unavailable' },
  [CAMERA_STATUS.ERROR]: { variant: 'error', label: 'Camera Error' },
};

export default function CameraPanel({
  videoRef,
  status,
  errorMessage,
  streamInfo,
  capturedFrame,
  onStartCamera,
  onStopCamera,
  onCaptureFrame,
  onClearFrame,
}) {
  const badge = CAMERA_BADGE_MAP[status] || CAMERA_BADGE_MAP[CAMERA_STATUS.IDLE];
  const isRequesting = status === CAMERA_STATUS.REQUESTING;
  const isActive = status === CAMERA_STATUS.ACTIVE;
  const hasError =
    status === CAMERA_STATUS.DENIED ||
    status === CAMERA_STATUS.UNAVAILABLE ||
    status === CAMERA_STATUS.ERROR;

  return (
    <section className="card" aria-labelledby="camera-panel-heading">
      <div className="panel-header">
        <h2 id="camera-panel-heading" className="panel-title">
          <CameraIcon size={18} />
          <span>Camera Input</span>
        </h2>
        <StatusBadge variant={badge.variant} label={badge.label} />
      </div>

      <div className="panel-body">
        <div className="camera-stage">
          <video
            ref={videoRef}
            className={`camera-video ${isActive ? '' : 'camera-video--hidden'}`}
            autoPlay
            playsInline
            muted
            aria-label="Live webcam preview"
          />

          {!isActive && (
            <div className="camera-placeholder">
              <div className="camera-placeholder__icon">
                <CameraIcon size={24} />
              </div>
              <p className="camera-placeholder__title">
                {isRequesting
                  ? 'Waiting for camera permission…'
                  : hasError
                    ? 'Camera preview unavailable'
                    : 'Your camera is currently off'}
              </p>
              <p className="camera-placeholder__desc">
                {isRequesting
                  ? 'Please click Allow in your browser prompt to turn on your webcam.'
                  : 'Click "Start Camera" below to preview your video and begin signing.'}
              </p>
            </div>
          )}
        </div>

        {hasError && errorMessage && (
          <div className="notice-banner notice-banner--error" role="alert">
            <span className="notice-banner__icon">
              <AlertIcon size={18} />
            </span>
            <div className="notice-banner__content">
              <p className="notice-banner__title">Unable to Start Camera</p>
              <p>{errorMessage}</p>
            </div>
          </div>
        )}

        <div className="camera-controls">
          <button
            type="button"
            className="btn btn-primary"
            onClick={onStartCamera}
            disabled={isActive || isRequesting}
          >
            <CameraIcon size={18} />
            <span>{isRequesting ? 'Starting…' : 'Start Camera'}</span>
          </button>

          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={onStopCamera}
            disabled={!isActive && !isRequesting}
          >
            <StopCircleIcon size={18} />
            <span>Stop Camera</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCaptureFrame}
            disabled={!isActive}
          >
            <CaptureIcon size={18} />
            <span>Capture Frame</span>
          </button>
        </div>

        {isActive && streamInfo && (
          <p className="result-count">
            Connected camera: <strong>{streamInfo.label}</strong>
            {streamInfo.width && streamInfo.height
              ? ` (${streamInfo.width} × ${streamInfo.height})`
              : ''}
          </p>
        )}

        {capturedFrame && (
          <div className="captured-frame-card" aria-live="polite">
            <div className="captured-frame-card__header">
              <strong>Captured Frame</strong>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ minBlockSize: '2rem', padding: '0.25rem 0.65rem', fontSize: '0.8125rem' }}
                onClick={onClearFrame}
              >
                <TrashIcon size={14} />
                <span>Remove Frame</span>
              </button>
            </div>
            <div className="captured-frame-card__layout">
              <img
                src={capturedFrame.dataUrl}
                alt={`Captured webcam frame at ${capturedFrame.capturedAt}`}
                className="captured-frame-thumb"
              />
              <div className="captured-frame-meta">
                <span>
                  <strong>Size:</strong> {capturedFrame.width} &times; {capturedFrame.height} px
                </span>
                <span>
                  <strong>Captured at:</strong> {capturedFrame.capturedAt}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="instructions-box">
          <h3 className="instructions-box__title">Quick Instructions</h3>
          <ol className="instructions-list">
            <li>Sit in a well-lit area with a plain background behind you.</li>
            <li>Click <strong>Start Camera</strong> and allow camera access when prompted.</li>
            <li>Keep your upper body and both hands clearly visible inside the video frame.</li>
            <li>
              Click <strong>Capture Frame</strong> to take a snapshot, and click{' '}
              <strong>Stop Camera</strong> when finished.
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
