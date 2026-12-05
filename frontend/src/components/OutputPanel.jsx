import { useEffect, useRef, useState } from 'react';
import {
  AlertIcon,
  CheckIcon,
  CopyIcon,
  InfoIcon,
  LayersIcon,
  TrashIcon,
} from './Icons';
import StatusBadge from './StatusBadge';

export const OUTPUT_STATUS = {
  EMPTY: 'empty',
  LOADING: 'loading',
  FRAME_CAPTURED: 'frame_captured',
  SIMULATED_DEMO: 'simulated_demo',
};

const OUTPUT_BADGE_MAP = {
  [OUTPUT_STATUS.EMPTY]: { variant: 'neutral', label: 'Ready' },
  [OUTPUT_STATUS.LOADING]: { variant: 'info', label: 'Checking…' },
  [OUTPUT_STATUS.FRAME_CAPTURED]: {
    variant: 'info',
    label: 'Frame Captured',
  },
  [OUTPUT_STATUS.SIMULATED_DEMO]: {
    variant: 'warning',
    label: 'Simulated Preview',
  },
};

export default function OutputPanel({
  outputState,
  demoSamples,
  onLoadDemoSample,
  onClearAll,
  hasCapturedFrame,
}) {
  const { status, glossTokens, translatedText, statusMessage, demoLabel } = outputState;
  const badge = OUTPUT_BADGE_MAP[status] || OUTPUT_BADGE_MAP[OUTPUT_STATUS.EMPTY];

  const [copyFeedback, setCopyFeedback] = useState({ message: '', isError: false });
  const feedbackTimerRef = useRef(null);
  const lastAnnouncementRef = useRef('');

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  async function handleCopyText() {
    if (!translatedText) return;

    clearTimeout(feedbackTimerRef.current);
    let ok = false;

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(translatedText);
        ok = true;
      } else {
        throw new Error('Clipboard API unavailable');
      }
    } catch {
      ok = false;
    }

    let message = ok ? 'Copied' : 'Copy failed';
    if (message === lastAnnouncementRef.current) {
      message += '\u00A0';
    }
    lastAnnouncementRef.current = message;

    setCopyFeedback({ message, isError: !ok });
    feedbackTimerRef.current = setTimeout(() => {
      setCopyFeedback({ message: '', isError: false });
    }, 2200);
  }

  const canClear =
    hasCapturedFrame ||
    glossTokens.length > 0 ||
    Boolean(translatedText) ||
    status !== OUTPUT_STATUS.EMPTY;

  const isSimulated = status === OUTPUT_STATUS.SIMULATED_DEMO;

  return (
    <section className="card" aria-labelledby="output-panel-heading">
      <div className="panel-header">
        <h2 id="output-panel-heading" className="panel-title">
          <LayersIcon size={18} />
          <span>Translation Output</span>
        </h2>
        <StatusBadge variant={badge.variant} label={badge.label} />
      </div>

      <div className="panel-body">
        {isSimulated && (
          <div className="notice-banner notice-banner--warning" role="status">
            <span className="notice-banner__icon">
              <AlertIcon size={18} />
            </span>
            <div className="notice-banner__content">
              <p className="notice-banner__title">
                Simulated Sample ({demoLabel})
              </p>
              <p>
                This is simulated example text for previewing the display. It was not translated
                from your camera.
              </p>
            </div>
          </div>
        )}

        {status === OUTPUT_STATUS.FRAME_CAPTURED && (
          <div className="notice-banner" role="status">
            <span className="notice-banner__icon">
              <InfoIcon size={18} />
            </span>
            <div className="notice-banner__content">
              <p className="notice-banner__title">Frame Captured</p>
              <p>{statusMessage}</p>
            </div>
          </div>
        )}

        {status === OUTPUT_STATUS.LOADING && (
          <div className="notice-banner" role="status">
            <span className="notice-banner__icon">
              <InfoIcon size={18} />
            </span>
            <div className="notice-banner__content">
              <p className="notice-banner__title">Processing Frame…</p>
              <p>Checking translation service availability.</p>
            </div>
          </div>
        )}

        <div className="output-block">
          <div className="output-label-row">
            <span className="output-label" id="gloss-display-label">
              Recognised Sign / Gloss
            </span>
            {isSimulated && (
              <span className="status-badge status-badge--warning">Simulated</span>
            )}
          </div>
          <div
            className="gloss-box"
            aria-labelledby="gloss-display-label"
            aria-live="polite"
          >
            {glossTokens.length > 0 ? (
              glossTokens.map((token, idx) => (
                <span key={`${token}-${idx}`} className="gloss-token">
                  {token}
                </span>
              ))
            ) : (
              <span className="output-empty-text">
                Recognised sign words will appear here.
              </span>
            )}
          </div>
        </div>

        <div className="output-block">
          <div className="output-label-row">
            <span className="output-label" id="translated-text-label">
              Translated Text
            </span>
          </div>
          <div
            id="translated-text-output"
            className="translated-text-box"
            aria-labelledby="translated-text-label"
            aria-live="polite"
          >
            {translatedText ? (
              <p>{translatedText}</p>
            ) : (
              <p className="output-empty-text">
                No translated text yet. Start your camera to capture a frame, or select a sample
                preview below to see how translated sentences look.
              </p>
            )}
          </div>
        </div>

        <div className="output-actions">
          <div className="output-actions__group">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleCopyText}
              disabled={!translatedText}
            >
              {copyFeedback.message && !copyFeedback.isError ? (
                <CheckIcon size={16} />
              ) : (
                <CopyIcon size={16} />
              )}
              <span>Copy Text</span>
            </button>

            <span
              role="status"
              className={`copy-feedback ${copyFeedback.message ? 'is-visible' : ''} ${
                copyFeedback.isError ? 'is-error' : ''
              }`}
            >
              {copyFeedback.message}
            </span>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClearAll}
            disabled={!canClear}
          >
            <TrashIcon size={16} />
            <span>Clear</span>
          </button>
        </div>

        <div className="demo-controls-box">
          <p className="demo-controls-box__title">
            Sample Preview (Simulated Data)
          </p>
          <p className="demo-controls-box__desc">
            Try an example below to see how gloss words and translated sentences are displayed:
          </p>
          <div className="demo-controls-box__actions">
            {demoSamples.map((sample) => (
              <button
                key={sample.id}
                type="button"
                className="btn btn-subtle-blue"
                style={{ minBlockSize: '2.25rem', padding: '0.35rem 0.75rem', fontSize: '0.8125rem' }}
                onClick={() => onLoadDemoSample(sample)}
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
