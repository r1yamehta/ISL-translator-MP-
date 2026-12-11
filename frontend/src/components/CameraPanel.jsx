import { useState } from 'react';
import { CAMERA_STATUS } from '../hooks/useWebcam';
import {
  AlertIcon,
  CameraIcon,
  CaptureIcon,
  DownloadIcon,
  FlipIcon,
  GuideFrameIcon,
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

function FramingGuideOverlay() {
  return (
    <svg
      className="camera-guide-overlay"
      viewBox="0 0 640 360"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {/* Unobtrusive signing-zone boundary */}
      <rect
        x="72"
        y="26"
        width="496"
        height="312"
        rx="14"
        fill="none"
        stroke="rgba(96, 165, 250, 0.55)"
        strokeWidth="1.75"
        strokeDasharray="8 6"
      />
      {/* Corner viewfinder brackets */}
      <path
        d="M72 60 V36 A10 10 0 0 1 82 26 H108 M532 26 H558 A10 10 0 0 1 568 36 V60 M72 304 V328 A10 10 0 0 0 82 338 H108 M532 338 H558 A10 10 0 0 0 568 328 V304"
        fill="none"
        stroke="rgba(147, 197, 253, 0.92)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <rect x="228" y="14" width="184" height="22" rx="6" fill="rgba(15, 23, 42, 0.78)" />
      <text
        x="320"
        y="29"
        fontSize="11.5"
        fontWeight="600"
        fill="#e2e8f0"
        textAnchor="middle"
        fontFamily="sans-serif"
      >
        Keep Head &amp; Hands Inside Zone
      </text>
    </svg>
  );
}

export default function CameraPanel({
  videoRef,
  status,
  errorMessage,
  streamInfo,
  recordedClip,
  recordingStatus,
  recordingLabel = 'letter',
  recordingError,
  onStartRecording,
  onStopRecording,
  onSubmitRecording,
  onClearClip,
  processing,
  onStartCamera,
  onStopCamera,
}) {
  const [showGuide, setShowGuide] = useState(true);
  const [isMirrored, setIsMirrored] = useState(true);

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
            className={`camera-video ${isActive ? '' : 'camera-video--hidden'} ${
              isMirrored ? '' : 'camera-video--unmirrored'
            }`}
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

          {showGuide && <FramingGuideOverlay />}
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

        <div className="camera-controls-wrap">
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
              onClick={onStartRecording}
              disabled={!isActive || recordingStatus !== 'idle' || processing}
            >
              <CaptureIcon size={18} />
              <span>Start Recording</span>
            </button>
            <button type="button" className="btn btn-danger-outline" onClick={onStopRecording} disabled={recordingStatus !== 'recording'}><StopCircleIcon size={18} /><span>Stop Recording</span></button>
          </div>

          <div className="camera-toggles">
            <button
              type="button"
              className={`btn ${showGuide ? 'btn-subtle-blue' : 'btn-secondary'}`}
              style={{ minBlockSize: '2.25rem', padding: '0.35rem 0.75rem', fontSize: '0.8125rem' }}
              aria-pressed={showGuide}
              onClick={() => setShowGuide((prev) => !prev)}
            >
              <GuideFrameIcon size={15} />
              <span>Framing Guide: {showGuide ? 'On' : 'Off'}</span>
            </button>

            <button
              type="button"
              className={`btn ${isMirrored ? 'btn-subtle-blue' : 'btn-secondary'}`}
              style={{ minBlockSize: '2.25rem', padding: '0.35rem 0.75rem', fontSize: '0.8125rem' }}
              aria-pressed={isMirrored}
              onClick={() => setIsMirrored((prev) => !prev)}
            >
              <FlipIcon size={15} />
              <span>Mirror: {isMirrored ? 'On' : 'Off'}</span>
            </button>
          </div>
        </div>

        {isActive && streamInfo && (
          <p className="result-count">
            Connected camera: <strong>{streamInfo.label}</strong>
            {streamInfo.width && streamInfo.height
              ? ` (${streamInfo.width} × ${streamInfo.height})`
              : ''}
          </p>
        )}

        {recordingError && <div className="notice-banner notice-banner--error" role="alert">{recordingError}</div>}
        {recordingStatus !== 'idle' && <p role="status">{recordingStatus === 'recording' ? `Recording one ${recordingLabel}…` : 'Finishing recording…'}</p>}
        {recordedClip && (
          <div className="captured-frame-card" aria-live="polite">
            <div className="captured-frame-card__header">
              <strong>Recorded clip</strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ minBlockSize: '2rem', padding: '0.25rem 0.65rem', fontSize: '0.8125rem' }}
                  onClick={onClearClip}
                  disabled={processing}
                >
                  <TrashIcon size={14} />
                  <span>Discard Clip</span>
                </button>
              </div>
            </div>
            <div className="captured-frame-card__layout">
              <video
                src={recordedClip.url}
                controls playsInline aria-label="Recorded clip preview"
                className="captured-frame-thumb"
              />
              <button type="button" className="btn btn-primary" disabled={processing} onClick={onSubmitRecording}>{processing ? 'Processing…' : 'Submit Recording'}</button>
            </div>
          </div>
        )}

        <div className="instructions-box">
          <h3 className="instructions-box__title">Quick Instructions</h3>
          <ol className="instructions-list">
            <li>Sit in a well-lit area and use the <strong>Framing Guide</strong> to center your head and hands.</li>
            <li>Click <strong>Start Camera</strong> and allow camera access when prompted.</li>
            <li>Keep your upper body and both hands clearly visible inside the dashed boundary.</li>
            <li>
              Record one {recordingLabel}, stop the recording, preview and submit it. The mirror control changes the preview only.
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
