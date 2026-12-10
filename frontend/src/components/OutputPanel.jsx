import { useEffect, useRef, useState } from 'react';
import { GLOSS_CHIPS } from '../services/translationService';
import {
  AlertIcon,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  InfoIcon,
  LayersIcon,
  StopCircleIcon,
  TrashIcon,
  VolumeIcon,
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

function selectEnglishVoice(voices) {
  if (!voices || voices.length === 0) return null;
  return (
    voices.find((v) => v.lang.toLowerCase() === 'en-in') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
    null
  );
}

export default function OutputPanel({
  outputState,
  demoSamples,
  onLoadDemoSample,
  onAddGlossChip,
  onRemoveGlossIndex,
  onClearAll,
  hasCapturedFrame,
}) {
  const { status, glossTokens, translatedText, statusMessage, demoLabel } = outputState;
  const badge = OUTPUT_BADGE_MAP[status] || OUTPUT_BADGE_MAP[OUTPUT_STATUS.EMPTY];

  const [copyFeedback, setCopyFeedback] = useState({ message: '', isError: false });
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechRate, setSpeechRate] = useState(1);
  const [speechNotice, setSpeechNotice] = useState('');

  const feedbackTimerRef = useRef(null);
  const lastAnnouncementRef = useRef('');

  const speechSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
      }
      if (speechSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [speechSupported]);

  useEffect(() => {
    if (speechSupported) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [translatedText, speechSupported]);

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

  function handleToggleSpeak() {
    if (!translatedText) return;
    if (!speechSupported) {
      setSpeechNotice('Voice playback is not supported in this browser.');
      return;
    }

    setSpeechNotice('');

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(translatedText);
    const voices = window.speechSynthesis.getVoices();
    const matchedVoice = selectEnglishVoice(voices);
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }
    utterance.lang = 'en-IN';
    utterance.rate = speechRate;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = (event) => {
      setIsSpeaking(false);
      if (event?.error !== 'canceled' && event?.error !== 'interrupted') {
        setSpeechNotice('Audio playback is unavailable in this browser environment.');
      }
    };

    window.speechSynthesis.speak(utterance);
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
                This is simulated example text for previewing the display and voice playback. It
                was not translated from your camera.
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
              glossTokens.map((token, idx) =>
                isSimulated ? (
                  <button
                    key={`${token}-${idx}`}
                    type="button"
                    className="gloss-token gloss-token--removable"
                    aria-label={`Remove ${token}`}
                    onClick={() => onRemoveGlossIndex(idx)}
                  >
                    <span>{token}</span>
                    <CloseIcon size={12} />
                  </button>
                ) : (
                  <span key={`${token}-${idx}`} className="gloss-token">
                    {token}
                  </span>
                )
              )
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
                No translated text yet. Start your camera to capture a frame, or click sign words
                below to build a sample sentence and hear it read aloud.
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

            <button
              type="button"
              className={`btn ${isSpeaking ? 'btn-danger-outline' : 'btn-subtle-blue'}`}
              onClick={handleToggleSpeak}
              disabled={!translatedText}
            >
              {isSpeaking ? <StopCircleIcon size={16} /> : <VolumeIcon size={16} />}
              <span>{isSpeaking ? 'Stop Audio' : 'Speak'}</span>
            </button>

            <label htmlFor="speech-rate-select" className="visually-hidden">
              Speech playback speed
            </label>
            <select
              id="speech-rate-select"
              className="rate-select"
              value={speechRate}
              onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
              aria-label="Speech speed"
            >
              <option value={0.85}>0.85&times;</option>
              <option value={1}>1.0&times;</option>
              <option value={1.2}>1.2&times;</option>
            </select>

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

        {speechNotice && (
          <p className="result-count" role="status">
            {speechNotice}
          </p>
        )}

        <div className="demo-controls-box">
          <p className="demo-controls-box__title">
            Interactive Sample Builder (Simulated Preview)
          </p>
          <p className="demo-controls-box__desc">
            Tap sign words to build a sample sentence (or pick a preset), then click{' '}
            <strong>Speak</strong> to hear it read aloud:
          </p>

          <div className="gloss-chip-picker" role="group" aria-label="Add sign word">
            {GLOSS_CHIPS.map((chip) => (
              <button
                key={chip.token}
                type="button"
                className="gloss-chip-btn"
                onClick={() => onAddGlossChip(chip.token)}
              >
                + {chip.token}
              </button>
            ))}
          </div>

          <div className="demo-controls-box__actions">
            {demoSamples.map((sample) => (
              <button
                key={sample.id}
                type="button"
                className="btn btn-subtle-blue"
                style={{ minBlockSize: '2.15rem', padding: '0.3rem 0.68rem', fontSize: '0.8rem' }}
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
