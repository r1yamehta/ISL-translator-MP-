import { useEffect, useRef, useState } from 'react';
import CameraPanel from '../components/CameraPanel';
import { useWebcam } from '../hooks/useWebcam';
import { submitRecordedClip } from '../services/translationService';
import { appendLetter, backspace, finalize } from '../services/wordSession';

export default function LiveTranslatorPage() {
  const webcam = useWebcam();
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [word, setWord] = useState('');
  const [correction, setCorrection] = useState('');
  const [finalized, setFinalized] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  const requestRef = useRef(null);
  const confirmedRef = useRef(false);

  useEffect(() => () => requestRef.current?.abort(), []);

  async function submit() {
    if (!webcam.recordedClip || requestRef.current) return;
    const controller = new AbortController();
    requestRef.current = controller;
    const timer = setTimeout(() => controller.abort(), 120000);
    confirmedRef.current = false;
    setProcessing(true); setError(''); setResult(null); setCorrection('');
    try {
      const response = await submitRecordedClip(webcam.recordedClip, controller.signal);
      if (requestRef.current === controller) setResult(response);
    } catch (err) {
      if (requestRef.current === controller) setError(err.name === 'AbortError' ? 'Request timed out.' : err.message || 'Backend unavailable.');
    } finally {
      clearTimeout(timer);
      if (requestRef.current === controller) { requestRef.current = null; setProcessing(false); }
    }
  }

  function resetAttempt() { webcam.clearClip(); setResult(null); setError(''); setCorrection(''); }
  function startRecording() { if (webcam.startRecording()) { setResult(null); setError(''); setCorrection(''); } }
  function confirm(letter) {
    if (!result || confirmedRef.current || result.status === 'retry' || !/^[A-Z]$/.test(letter)) return;
    confirmedRef.current = true;
    setWord((previous) => appendLetter(previous, letter)); setFinalized(''); resetAttempt();
  }
  async function copy() {
    try { await navigator.clipboard.writeText(finalized || word); setCopyStatus('Copied'); }
    catch { setCopyStatus('Copy failed'); }
  }

  return <>
    <div className="page-hero-band"><div className="container"><span className="section-eyebrow">Fingerspelling Workspace</span><h1 className="page-title">Record One Letter</h1><p className="page-lead">Record one ISL alphabet per clip. Review and confirm each letter before adding it to your word.</p></div></div>
    <section className="translator-section"><div className="container translator-container"><div className="translator-workspace">
      <CameraPanel videoRef={webcam.videoRef} status={webcam.status} errorMessage={webcam.errorMessage} streamInfo={webcam.streamInfo} recordedClip={webcam.recordedClip} recordingStatus={webcam.recordingStatus} recordingError={webcam.recordingError} onStartCamera={webcam.startCamera} onStopCamera={webcam.stopCamera} onStartRecording={startRecording} onStopRecording={webcam.stopRecording} onClearClip={resetAttempt} onSubmitRecording={submit} processing={processing} />
      <section className="card" aria-labelledby="letter-heading"><div className="panel-header"><h2 id="letter-heading" className="panel-title">Letter and Word</h2></div><div className="panel-body">
        {processing && <p role="status">Processing recording…</p>}
        {error && <div className="notice-banner notice-banner--error" role="alert">{error}</div>}
        {result?.status === 'retry' && <div className="notice-banner notice-banner--warning" role="status"><strong>Unable to recognise.</strong> {result.reason}</div>}
        {result && result.status !== 'retry' && <div className="output-block" aria-live="polite">
          <p><strong>Predicted letter: {result.prediction}</strong> ({result.status === 'high_confidence' ? 'high confidence' : 'confirmation required'})</p>
          <p>Model score: {result.confidence}% · Frame agreement: {result.frame_agreement}%</p>
          <p>Scores are not calibrated probabilities of correctness. Check every letter.</p>
          <p>Alternatives: {result.candidates.map((candidate) => `${candidate.letter} (${candidate.confidence}%)`).join(', ')}</p>
          <div className="camera-controls"><button type="button" className="btn btn-primary" onClick={() => confirm(result.prediction)}>Confirm Letter</button>
          <label>Correct letter <input aria-label="Correct letter" value={correction} maxLength={1} onChange={(event) => setCorrection(event.target.value.toUpperCase().replace(/[^A-Z]/g, ''))} /></label>
          <button type="button" className="btn btn-secondary" disabled={!/^[A-Z]$/.test(correction)} onClick={() => confirm(correction)}>Confirm Correction</button></div>
        </div>}
        {(result || error) && <button type="button" className="btn btn-secondary" onClick={resetAttempt}>Retry Recording</button>}
        <div className="output-block"><p className="output-label">Confirmed letters</p><div className="translated-text-box" aria-live="polite">{word || 'No confirmed letters yet.'}</div></div>
        <div className="camera-controls"><button type="button" className="btn btn-secondary" disabled={!word} onClick={() => { setWord(backspace(word)); setFinalized(''); }}>Backspace</button><button type="button" className="btn btn-secondary" disabled={!word} onClick={() => { setWord(''); setFinalized(''); }}>Clear Word</button><button type="button" className="btn btn-secondary" disabled={!word} onClick={() => setFinalized(finalize(word).text)}>Finalise Word</button><button type="button" className="btn btn-primary" disabled={!word} onClick={copy}>Copy Text</button></div>
        {finalized && <p role="status">Finalised: {finalized}</p>}{copyStatus && <p role="status">{copyStatus}</p>}
      </div></section>
    </div></div></section>
  </>;
}
