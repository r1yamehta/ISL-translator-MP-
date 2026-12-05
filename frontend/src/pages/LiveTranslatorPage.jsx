import { useState } from 'react';
import CameraPanel from '../components/CameraPanel';
import OutputPanel, { OUTPUT_STATUS } from '../components/OutputPanel';
import { useWebcam } from '../hooks/useWebcam';
import {
  getSimulatedDemoSamples,
  submitCapturedFrame,
} from '../services/translationService';

const INITIAL_OUTPUT_STATE = {
  status: OUTPUT_STATUS.EMPTY,
  glossTokens: [],
  translatedText: '',
  statusMessage: '',
  demoLabel: '',
};

export default function LiveTranslatorPage() {
  const {
    videoRef,
    status: cameraStatus,
    errorMessage: cameraError,
    streamInfo,
    capturedFrame,
    startCamera,
    stopCamera,
    captureFrame,
    clearCapturedFrame,
  } = useWebcam();

  const [outputState, setOutputState] = useState(INITIAL_OUTPUT_STATE);
  const demoSamples = getSimulatedDemoSamples();

  async function handleCaptureFrame() {
    const frame = captureFrame();
    if (!frame) return;

    setOutputState((prev) => ({
      ...prev,
      status: OUTPUT_STATUS.LOADING,
    }));

    const result = await submitCapturedFrame(frame);

    setOutputState({
      status: OUTPUT_STATUS.FRAME_CAPTURED,
      glossTokens: result.glossTokens,
      translatedText: result.translatedText,
      statusMessage: result.statusMessage,
      demoLabel: '',
    });
  }

  function handleLoadDemoSample(sample) {
    setOutputState({
      status: OUTPUT_STATUS.SIMULATED_DEMO,
      glossTokens: sample.glossTokens,
      translatedText: sample.translatedText,
      statusMessage: '',
      demoLabel: sample.label,
    });
  }

  function handleClearAll() {
    clearCapturedFrame();
    setOutputState(INITIAL_OUTPUT_STATE);
  }

  function handleClearFrameOnly() {
    clearCapturedFrame();
    if (outputState.status === OUTPUT_STATUS.FRAME_CAPTURED) {
      setOutputState(INITIAL_OUTPUT_STATE);
    }
  }

  return (
    <>
      <div className="page-hero-band">
        <div className="container">
          <span className="section-eyebrow">Translator Workspace</span>
          <h1 className="page-title">Live Sign Language Translator</h1>
          <p className="page-lead">
            Turn on your webcam, frame your hands clearly, and capture frames for translation. Use
            Copy Text or Clear on the right panel to manage your output.
          </p>
        </div>
      </div>

      <section className="translator-section">
        <div className="container">
          <div className="translator-workspace">
            <CameraPanel
              videoRef={videoRef}
              status={cameraStatus}
              errorMessage={cameraError}
              streamInfo={streamInfo}
              capturedFrame={capturedFrame}
              onStartCamera={startCamera}
              onStopCamera={stopCamera}
              onCaptureFrame={handleCaptureFrame}
              onClearFrame={handleClearFrameOnly}
            />

            <OutputPanel
              outputState={outputState}
              demoSamples={demoSamples}
              onLoadDemoSample={handleLoadDemoSample}
              onClearAll={handleClearAll}
              hasCapturedFrame={Boolean(capturedFrame)}
            />
          </div>
        </div>
      </section>
    </>
  );
}
