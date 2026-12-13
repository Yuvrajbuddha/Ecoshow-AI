import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  FlipHorizontal,
  Loader2,
  RefreshCw,
  Upload,
  X,
} from 'lucide-react';

export function isMobileDevice(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }
  const ua = navigator.userAgent || '';
  const mobileUa =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  const iPadDesktopUa =
    navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  const coarsePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches &&
    navigator.maxTouchPoints > 0;

  return mobileUa || iPadDesktopUa || coarsePointer;
}

function getCameraErrorMessage(err: unknown): string {
  const errorName =
    err && typeof err === 'object' && 'name' in err
      ? String((err as { name?: string }).name)
      : '';

  switch (errorName) {
    case 'NotAllowedError':
    case 'PermissionDeniedError':
    case 'SecurityError':
      return 'Camera permission was denied. Allow camera access in your browser settings, or upload an image instead.';
    case 'NotFoundError':
    case 'DevicesNotFoundError':
      return 'No camera was detected on this device. Connect a webcam or upload an image instead.';
    case 'NotReadableError':
    case 'TrackStartError':
    case 'AbortError':
      return 'Your camera is currently in use by another application or browser tab. Close the other app and try again, or upload an image instead.';
    case 'OverconstrainedError':
    case 'ConstraintNotSatisfiedError':
      return 'Could not start the camera with the requested settings. Please retry or upload an image instead.';
    default:
      return 'Unable to start the camera stream right now. Please try again or upload an image instead.';
  }
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64Data] = dataUrl.split(',');
  const mimeMatch = header.match(/:(.*?);/);
  const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binaryString = atob(base64Data || '');
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

interface CameraCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCaptureFile: (file: File) => void;
  onFallbackUpload: () => void;
}

export const CameraCaptureModal: React.FC<CameraCaptureModalProps> = ({
  isOpen,
  onClose,
  onCaptureFile,
  onFallbackUpload,
}) => {
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [isStarting, setIsStarting] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [hasMultipleCameras, setHasMultipleCameras] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const requestIdRef = useRef(0);
  const isMountedRef = useRef(true);

  const stopStream = useCallback(() => {
    requestIdRef.current += 1;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // Ignore track stop errors on already-ended tracks.
        }
      });
      streamRef.current = null;
    }

    if (videoRef.current) {
      try {
        videoRef.current.pause();
        videoRef.current.srcObject = null;
      } catch {
        // Ignore cleanup errors if element is detaching.
      }
    }

    setIsVideoReady(false);
  }, []);

  const startStream = useCallback(
    async (preferredFacing: 'environment' | 'user') => {
      stopStream();

      const currentRequestId = requestIdRef.current;
      setCameraError(null);
      setIsStarting(true);
      setIsVideoReady(false);

      if (typeof window !== 'undefined' && !window.isSecureContext) {
        setIsStarting(false);
        setCameraError(
          'Live camera access requires a secure (HTTPS) connection. Please open EcoSort AI over HTTPS or upload an image instead.'
        );
        return;
      }

      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices ||
        typeof navigator.mediaDevices.getUserMedia !== 'function'
      ) {
        setIsStarting(false);
        setCameraError(
          'Your browser does not support live camera access. Please upload an image from your device instead.'
        );
        return;
      }

      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: preferredFacing },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
            audio: false,
          });
        } catch (constraintErr: unknown) {
          const errName =
            constraintErr &&
            typeof constraintErr === 'object' &&
            'name' in constraintErr
              ? String((constraintErr as { name?: string }).name)
              : '';

          if (
            errName === 'OverconstrainedError' ||
            errName === 'ConstraintNotSatisfiedError' ||
            errName === 'TypeError'
          ) {
            stream = await navigator.mediaDevices.getUserMedia({
              video: true,
              audio: false,
            });
          } else {
            throw constraintErr;
          }
        }

        // If modal closed, unmounted, or another startStream began while waiting, release immediately.
        if (
          !isMountedRef.current ||
          currentRequestId !== requestIdRef.current
        ) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;

        const videoEl = videoRef.current;
        if (!videoEl) {
          stream.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
          setIsStarting(false);
          setCameraError(
            'Camera preview could not initialize. Please try again or upload an image instead.'
          );
          return;
        }

        videoEl.srcObject = stream;
        videoEl.muted = true;
        videoEl.playsInline = true;

        try {
          await videoEl.play();
        } catch (playErr) {
          console.warn('Video play notice:', playErr);
        }

        if (
          !isMountedRef.current ||
          currentRequestId !== requestIdRef.current
        ) {
          stopStream();
          return;
        }

        if (videoEl.readyState >= 2 && videoEl.videoWidth > 0) {
          setIsVideoReady(true);
        }
        setIsStarting(false);

        if (typeof navigator.mediaDevices.enumerateDevices === 'function') {
          try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const videoInputs = devices.filter((d) => d.kind === 'videoinput');
            if (isMountedRef.current) {
              setHasMultipleCameras(videoInputs.length > 1);
            }
          } catch {
            // Optional device count check.
          }
        }
      } catch (err: unknown) {
        if (
          !isMountedRef.current ||
          currentRequestId !== requestIdRef.current
        ) {
          return;
        }
        stopStream();
        setIsStarting(false);
        setCameraError(getCameraErrorMessage(err));
      }
    },
    [stopStream]
  );

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      stopStream();
    };
  }, [stopStream]);

  useEffect(() => {
    if (isOpen) {
      startStream(facingMode);
    } else {
      stopStream();
      setCameraError(null);
      setIsStarting(false);
    }
  }, [isOpen, facingMode, startStream, stopStream]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        stopStream();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, stopStream]);

  const handleClose = () => {
    stopStream();
    onClose();
  };

  const handleFlipCamera = () => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  const handleCapture = async () => {
    const video = videoRef.current;
    if (!video || !isVideoReady || video.videoWidth <= 0 || video.videoHeight <= 0) {
      setCameraError(
        'Camera preview is still loading. Please wait a moment and try capturing again.'
      );
      return;
    }

    setIsCapturing(true);
    let canvas: HTMLCanvasElement | null = null;
    try {
      canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Canvas context unavailable');
      }

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const blob = await new Promise<Blob | null>((resolve) => {
        canvas?.toBlob((result) => resolve(result), 'image/jpeg', 0.92);
      });

      const finalBlob = blob || dataUrlToBlob(canvas.toDataURL('image/jpeg', 0.92));
      const capturedFile = new File(
        [finalBlob],
        `waste-photo-${Date.now()}.jpg`,
        { type: 'image/jpeg' }
      );

      stopStream();
      onCaptureFile(capturedFile);
      onClose();
    } catch {
      setCameraError(
        'Failed to capture image from camera. Please try again or upload an image instead.'
      );
    } finally {
      if (canvas) {
        canvas.width = 0;
        canvas.height = 0;
      }
      if (isMountedRef.current) {
        setIsCapturing(false);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Live Waste Camera"
      className="fixed inset-0 z-50 bg-[#303832]/85 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="relative w-full max-w-xl bg-white rounded-2xl overflow-hidden border border-[#E5EBD8] shadow-2xl flex flex-col">
        {/* Header Bar */}
        <div className="px-5 py-3.5 bg-white border-b border-[#E5EBD8] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[#303832]">
            <Camera className="w-4 h-4 text-[#30483B]" />
            <span className="text-sm font-semibold">Live Waste Camera</span>
          </div>

          <div className="flex items-center gap-1.5">
            {hasMultipleCameras && !cameraError && (
              <button
                type="button"
                onClick={handleFlipCamera}
                disabled={isStarting || isCapturing}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#303832] hover:bg-[#F0F0E7] border border-[#E5EBD8] inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
                title="Switch Camera"
              >
                <FlipHorizontal className="w-3.5 h-3.5 text-[#526B50]" />
                <span>Switch</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleClose}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#777E79] hover:text-[#303832] hover:bg-[#F0F0E7] inline-flex items-center gap-1 transition-colors"
              aria-label="Close Camera"
            >
              <X className="w-4 h-4" />
              <span>Close Camera</span>
            </button>
          </div>
        </div>

        {/* Video Preview / Error Viewport */}
        <div className="relative w-full aspect-4/3 bg-[#303832] flex items-center justify-center overflow-hidden">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            onLoadedMetadata={() => {
              const video = videoRef.current;
              if (video && video.videoWidth > 0) {
                setIsVideoReady(true);
                setIsStarting(false);
              }
            }}
            onCanPlay={() => {
              const video = videoRef.current;
              if (video && video.videoWidth > 0) {
                setIsVideoReady(true);
                setIsStarting(false);
              }
            }}
            onError={() => {
              stopStream();
              setIsStarting(false);
              setCameraError(
                'The camera video stream failed to play. Please retry or upload an image instead.'
              );
            }}
            className={`w-full h-full object-cover ${
              cameraError ? 'hidden' : 'block'
            }`}
          />

          {!cameraError && isVideoReady && (
            <div className="absolute inset-6 border border-[#E5EBD8]/70 border-dashed rounded-xl pointer-events-none flex items-end justify-center pb-3">
              <span className="text-[#F0F0E7] text-xs font-medium bg-[#303832]/75 px-3 py-1 rounded-lg">
                Center waste item in frame
              </span>
            </div>
          )}

          {isStarting && !cameraError && (
            <div className="absolute inset-0 bg-[#303832]/85 flex flex-col items-center justify-center gap-3 text-[#F0F0E7] p-6 text-center">
              <Loader2 className="w-7 h-7 animate-spin text-[#91A779]" />
              <div className="space-y-1">
                <p className="text-sm font-medium">Opening camera...</p>
                <p className="text-xs text-[#E5EBD8]/80">
                  Allow camera permission if prompted by your browser.
                </p>
              </div>
            </div>
          )}

          {cameraError && (
            <div className="absolute inset-0 bg-[#F0F0E7] flex flex-col items-center justify-center p-6 sm:p-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-xl bg-[#E5EBD8] text-[#30483B] flex items-center justify-center">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div className="space-y-1.5 max-w-md">
                <p className="text-sm font-semibold text-[#303832]">
                  Camera unavailable
                </p>
                <p className="text-xs sm:text-sm text-[#777E79] leading-relaxed">
                  {cameraError}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => startStream(facingMode)}
                  className="px-4 py-2 rounded-lg bg-white hover:bg-[#E5EBD8] text-[#303832] border border-[#E5EBD8] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#526B50]" />
                  <span>Try Again</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onFallbackUpload();
                  }}
                  className="px-4 py-2 rounded-lg bg-[#30483B] hover:bg-[#526B50] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Image Instead</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="px-5 py-4 bg-[#F0F0E7] border-t border-[#E5EBD8] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2.5 rounded-lg bg-white hover:bg-[#E5EBD8]/70 text-[#303832] border border-[#E5EBD8] text-xs sm:text-sm font-medium transition-colors"
          >
            Close Camera
          </button>

          <button
            id="camera-shutter-btn"
            type="button"
            onClick={handleCapture}
            disabled={!isVideoReady || isStarting || isCapturing || Boolean(cameraError)}
            className="px-6 py-2.5 rounded-lg bg-[#30483B] hover:bg-[#526B50] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors"
          >
            {isCapturing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Capturing...</span>
              </>
            ) : (
              <>
                <Camera className="w-4 h-4" />
                <span>Capture Photo</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
