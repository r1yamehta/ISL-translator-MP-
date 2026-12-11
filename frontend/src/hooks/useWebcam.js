import { useCallback, useEffect, useRef, useState } from 'react';

export const CAMERA_STATUS = {
  IDLE: 'idle',
  REQUESTING: 'requesting',
  ACTIVE: 'active',
  DENIED: 'denied',
  UNAVAILABLE: 'unavailable',
  ERROR: 'error',
};

function mapMediaError(error) {
  if (!error) {
    return {
      status: CAMERA_STATUS.ERROR,
      message: 'An unexpected camera error occurred. Please try again.',
    };
  }

  switch (error.name) {
    case 'NotAllowedError':
    case 'PermissionDeniedError':
      return {
        status: CAMERA_STATUS.DENIED,
        message:
          'Camera permission was denied. Allow camera access in your browser site settings and click "Start Camera" to try again.',
      };
    case 'NotFoundError':
    case 'DevicesNotFoundError':
      return {
        status: CAMERA_STATUS.UNAVAILABLE,
        message:
          'No camera device was detected. Connect a webcam and verify it is enabled in your operating system.',
      };
    case 'NotReadableError':
    case 'TrackStartError':
      return {
        status: CAMERA_STATUS.ERROR,
        message:
          'Your camera is currently in use by another application or could not be started. Close other video apps and retry.',
      };
    case 'OverconstrainedError':
      return {
        status: CAMERA_STATUS.ERROR,
        message:
          'The requested camera resolution is not supported by your device. Please try again with default settings.',
      };
    case 'SecurityError':
      return {
        status: CAMERA_STATUS.UNAVAILABLE,
        message:
          'Camera access requires a secure context (HTTPS or localhost).',
      };
    default:
      return {
        status: CAMERA_STATUS.ERROR,
        message: `Unable to access camera (${error.name || 'Error'}). Check device permissions and try again.`,
      };
  }
}

/**
 * Manages live webcam stream lifecycle via navigator.mediaDevices.getUserMedia
 * and frame acquisition via an HTMLCanvasElement.
 */
export function useWebcam() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const clipUrlRef = useRef(null);
  const generationRef = useRef(0);

  const [status, setStatus] = useState(CAMERA_STATUS.IDLE);
  const [errorMessage, setErrorMessage] = useState('');
  const [capturedFrame, setCapturedFrame] = useState(null);
  const [streamInfo, setStreamInfo] = useState(null);
  const [recordingStatus, setRecordingStatus] = useState('idle');
  const [recordingError, setRecordingError] = useState('');
  const [recordedClip, setRecordedClip] = useState(null);

  const clearClip = useCallback(() => {
    if (clipUrlRef.current) URL.revokeObjectURL(clipUrlRef.current);
    clipUrlRef.current = null;
    setRecordedClip(null);
  }, []);

  const stopRecording = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      setRecordingStatus('stopping');
      recorder.stop();
    }
  }, []);

  const startRecording = useCallback(() => {
    if (!streamRef.current || recorderRef.current || status !== CAMERA_STATUS.ACTIVE) return false;
    if (typeof MediaRecorder === 'undefined') { setRecordingError('This browser cannot record video.'); return false; }
    const type = ['video/webm;codecs=vp8', 'video/webm;codecs=vp9', 'video/webm'].find((item) => MediaRecorder.isTypeSupported(item));
    if (!type) { setRecordingError('This browser cannot record WebM.'); return false; }
    try {
      clearClip(); setRecordingError(''); chunksRef.current = [];
      let size = 0;
      let failed = false;
      const recorder = new MediaRecorder(streamRef.current, { mimeType: type });
      recorderRef.current = recorder;
      recorder.ondataavailable = ({ data }) => {
        size += data.size;
        if (size > 25 * 1024 * 1024) { failed = true; chunksRef.current = []; setRecordingError('Recording exceeds 25 MiB.'); stopRecording(); }
        else if (data.size && !failed) chunksRef.current.push(data);
      };
      recorder.onerror = () => { failed = true; setRecordingError('Recording failed. Please retry.'); };
      recorder.onstop = () => {
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = null; recorderRef.current = null; setRecordingStatus('idle');
        if (failed) { chunksRef.current = []; return; }
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || type });
        chunksRef.current = [];
        if (!blob.size) { setRecordingError('The recording is empty. Please retry.'); return; }
        const url = URL.createObjectURL(blob); clipUrlRef.current = url;
        setRecordedClip({ blob, url, fileName: 'isl-letter.webm' });
      };
      recorder.start(500); setRecordingStatus('recording');
      timerRef.current = setTimeout(stopRecording, 30000);
      return true;
    } catch { recorderRef.current = null; setRecordingError('Could not start recording.'); return false; }
  }, [clearClip, status, stopRecording]);

  const stopTracks = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.stop();
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const stopCamera = useCallback(() => {
    generationRef.current += 1;
    stopRecording();
    stopTracks();
    setStreamInfo(null);
    setErrorMessage('');
    setStatus(CAMERA_STATUS.IDLE);
  }, [stopTracks, stopRecording]);

  const startCamera = useCallback(async () => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      setStatus(CAMERA_STATUS.UNAVAILABLE);
      setErrorMessage(
        'The MediaDevices API (getUserMedia) is unavailable in this browser or requires a secure (HTTPS / localhost) origin.'
      );
      return;
    }

    stopTracks();
    setErrorMessage('');
    setStatus(CAMERA_STATUS.REQUESTING);
    const generation = ++generationRef.current;

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      if (generation !== generationRef.current) { mediaStream.getTracks().forEach((track) => track.stop()); return; }

      streamRef.current = mediaStream;
      const [videoTrack] = mediaStream.getVideoTracks();
      const settings = videoTrack ? videoTrack.getSettings() : {};

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play().catch(() => {
          // Autoplay promise may resolve asynchronously once metadata arrives
        });
      }
      if (generation !== generationRef.current) return;

      setStreamInfo({
        label: videoTrack?.label || 'Webcam',
        width: settings.width || null,
        height: settings.height || null,
      });
      setStatus(CAMERA_STATUS.ACTIVE);
    } catch (err) {
      if (generation !== generationRef.current) return;
      stopTracks();
      const mapped = mapMediaError(err);
      setStatus(mapped.status);
      setErrorMessage(mapped.message);
    }
  }, [stopTracks]);

  const captureFrame = useCallback(
    ({ mirrored = true } = {}) => {
      const video = videoRef.current;
      if (!video || status !== CAMERA_STATUS.ACTIVE) {
        return null;
      }

      const width = video.videoWidth;
      const height = video.videoHeight;

      if (!width || !height) {
        setErrorMessage('Video stream is still initializing. Wait a moment before capturing a frame.');
        return null;
      }

      let canvas = canvasRef.current;
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvasRef.current = canvas;
      }

      canvas.width = width;
      canvas.height = height;

      const context = canvas.getContext('2d');
      if (!context) {
        setErrorMessage('Canvas 2D context is unavailable in this browser.');
        return null;
      }

      context.save();
      if (mirrored) {
        context.translate(width, 0);
        context.scale(-1, 1);
      }
      context.drawImage(video, 0, 0, width, height);
      context.restore();

      const dataUrl = canvas.toDataURL('image/png');
      const frameRecord = {
        dataUrl,
        width,
        height,
        capturedAt: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
      };

      setCapturedFrame(frameRecord);
      return frameRecord;
    },
    [status]
  );

  const clearCapturedFrame = useCallback(() => {
    setCapturedFrame(null);
  }, []);

  useEffect(() => {
    return () => {
      generationRef.current += 1;
      if (timerRef.current) clearTimeout(timerRef.current);
      if (recorderRef.current) {
        recorderRef.current.onstop = null;
        recorderRef.current.ondataavailable = null;
        recorderRef.current.onerror = null;
        if (recorderRef.current.state !== 'inactive') recorderRef.current.stop();
      }
      if (clipUrlRef.current) URL.revokeObjectURL(clipUrlRef.current);
      stopTracks();
    };
  }, [stopTracks]);

  return {
    videoRef,
    status,
    errorMessage,
    streamInfo,
    capturedFrame,
    startCamera,
    stopCamera,
    captureFrame,
    clearCapturedFrame,
    recordingStatus, recordingError, recordedClip, startRecording, stopRecording, clearClip,
  };
}
