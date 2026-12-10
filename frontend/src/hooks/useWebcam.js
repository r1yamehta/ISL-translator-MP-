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

  const [status, setStatus] = useState(CAMERA_STATUS.IDLE);
  const [errorMessage, setErrorMessage] = useState('');
  const [capturedFrame, setCapturedFrame] = useState(null);
  const [streamInfo, setStreamInfo] = useState(null);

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
    stopTracks();
    setStreamInfo(null);
    setErrorMessage('');
    setStatus(CAMERA_STATUS.IDLE);
  }, [stopTracks]);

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

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = mediaStream;
      const [videoTrack] = mediaStream.getVideoTracks();
      const settings = videoTrack ? videoTrack.getSettings() : {};

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play().catch(() => {
          // Autoplay promise may resolve asynchronously once metadata arrives
        });
      }

      setStreamInfo({
        label: videoTrack?.label || 'Webcam',
        width: settings.width || null,
        height: settings.height || null,
      });
      setStatus(CAMERA_STATUS.ACTIVE);
    } catch (err) {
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
  };
}
