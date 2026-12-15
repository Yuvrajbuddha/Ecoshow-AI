import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  Camera,
  Check,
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
  return mobileUa || iPadDesktopUa;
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
      return 'Camera permission was denied or blocked. Allow camera access in your browser permissions and try again, or upload an image instead.';
    case 'NotFoundError':
    case 'DevicesNotFoundError':
      return 'No camera was detected on this device. Connect a webcam or upload an image instead.';
    case 'NotReadableError':
    case 'TrackStartError':
    case 'AbortError':
      return 'Your camera is currently in use by another application or tab. Close the other app and try again, or upload an image instead.';
    case 'OverconstrainedError':
    case 'ConstraintNotSatisfiedError':
      return 'Could not start the camera with the requested settings. Please retry or upload an image instead.';
    default:
      return 'Unable to access the camera stream right now. Please try again or upload an image instead.';
  }
}

function isPermissionError(err: unknown): boolean {
  const errorName =
    err && typeof err === 'object' && 'name' in err
      ? String((err as { name?: string }).name)
      : '';
  return (
    errorName === 'NotAllowedError' ||
    errorName === 'PermissionDeniedError' ||
    errorName === 'SecurityError'
  );
}

function isLocalhostHost(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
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
  confirmLabel?: string;
}

export const CameraCaptureModal: React.FC<CameraCaptureModalProps> = ({
  isOpen,
  onClose,
  onCaptureFile,
  onFallbackUpload,
  confirmLabel = 'Analyze Photo',
}) => {
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>(() =>
    isMobileDevice() ? 'environment' : 'user'
  );
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [activeDeviceId, setActiveDeviceId] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedPreview, setCapturedPreview] = useState<{
    file: File;
    url: string;
  } | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const readinessIntervalRef = useRef<number | null>(null);
  const requestIdRef = useRef(0);
  const isMountedRef = useRef(true);

  const clearReadinessPoll = useCallback(() => {
    if (readinessIntervalRef.current !== null) {
      window.clearInterval(readinessIntervalRef.current);
      readinessIntervalRef.current = null;
    }
  }, []);

  const stopStream = useCallback(() => {
    requestIdRef.current += 1;
    clearReadinessPoll();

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
  }, [clearReadinessPoll]);

  const clearCapturedPreview = useCallback(() => {
    setCapturedPreview((prev) => {
      if (prev?.url) {
        URL.revokeObjectURL(prev.url);
      }
      return null;
    });
  }, []);

  const markVideoReadyIfAvailable = useCallback(() => {
    const video = videoRef.current;
    if (video && video.videoWidth > 0 && video.videoHeight > 0) {
      setIsVideoReady(true);
      setIsStarting(false);
      clearReadinessPoll();
      return true;
    }
    return false;
  }, [clearReadinessPoll]);

  const startStream = useCallback(
    async (
      preferredFacing: 'environment' | 'user',
      preferredDeviceId: string | null = null
    ) => {
      stopStream();

      const currentRequestId = requestIdRef.current;
      setCameraError(null);
      setIsStarting(true);
      setIsVideoReady(false);

      if (
        typeof window !== 'undefined' &&
        !window.isSecureContext &&
        !isLocalhostHost()
      ) {
        setIsStarting(false);
        setCameraError(
          'Live camera access requires a secure (HTTPS) or localhost connection. Please open EcoSort AI over HTTPS or upload an image instead.'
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
          'Your browser does not support live camera access (getUserMedia). Please upload an image from your device instead.'
        );
        return;
      }

      // Build ordered constraint candidates so mobile prefers rear camera and desktop gracefully falls back
      const constraintAttempts: MediaStreamConstraints[] = [];
      if (preferredDeviceId) {
        constraintAttempts.push({
          video: {
            deviceId: { exact: preferredDeviceId },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
      }
      constraintAttempts.push({
        video: {
          facingMode: { ideal: preferredFacing },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      constraintAttempts.push({
        video: {
          facingMode: preferredFacing,
        },
        audio: false,
      });
      constraintAttempts.push({
        video: true,
        audio: false,
      });

      try {
        let stream: MediaStream | null = null;
        let lastError: unknown = null;

        for (const constraints of constraintAttempts) {
          try {
            stream = await navigator.mediaDevices.getUserMedia(constraints);
            break;
          } catch (attemptErr: unknown) {
            lastError = attemptErr;
            // Do not keep retrying if the user explicitly denied permission
            if (isPermissionError(attemptErr)) {
              throw attemptErr;
            }
          }
        }

        if (!stream) {
          throw lastError || new Error('Unable to acquire camera stream');
        }

        // Release immediately if closed, unmounted, or superseded while awaiting permission
        if (
          !isMountedRef.current ||
          currentRequestId !== requestIdRef.current
        ) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;

        // Wait one animation frame if video element is just mounting in the portal
        let videoEl = videoRef.current;
        if (!videoEl) {
          await new Promise<void>((resolve) =>
            window.requestAnimationFrame(() => resolve())
          );
          videoEl = videoRef.current;
        }

        if (
          !videoEl ||
          !isMountedRef.current ||
          currentRequestId !== requestIdRef.current
        ) {
          stream.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
          if (isMountedRef.current && currentRequestId === requestIdRef.current) {
            setIsStarting(false);
            setCameraError(
              'Camera preview could not initialize. Please try again or upload an image instead.'
            );
          }
          return;
        }

        videoEl.srcObject = stream;
        videoEl.muted = true;
        videoEl.playsInline = true;
        videoEl.setAttribute('playsinline', 'true');
        videoEl.setAttribute('muted', 'true');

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

        // Check immediate readiness or poll briefly until video dimensions are populated
        if (!markVideoReadyIfAvailable()) {
          readinessIntervalRef.current = window.setInterval(() => {
            if (
              !isMountedRef.current ||
              currentRequestId !== requestIdRef.current
            ) {
              clearReadinessPoll();
              return;
            }
            markVideoReadyIfAvailable();
          }, 120);
        }

        setIsStarting(false);

        // Enumerate cameras after permission grant so front/rear and multi-webcam switching works
        if (typeof navigator.mediaDevices.enumerateDevices === 'function') {
          try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const videoInputs = devices.filter((d) => d.kind === 'videoinput');
            if (isMountedRef.current) {
              setVideoDevices(videoInputs);
              const activeTrack = stream.getVideoTracks()[0];
              const trackDeviceId = activeTrack?.getSettings?.().deviceId;
              if (trackDeviceId) {
                setActiveDeviceId(trackDeviceId);
              }
            }
          } catch {
            // Optional device enumeration.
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
    [stopStream, clearReadinessPoll, markVideoReadyIfAvailable]
  );

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      stopStream();
    };
  }, [stopStream]);

  // Revoke preview URL on unmount
  useEffect(() => {
    return () => {
      if (capturedPreview?.url) {
        URL.revokeObjectURL(capturedPreview.url);
      }
    };
  }, [capturedPreview]);

  useEffect(() => {
    if (isOpen) {
      if (!capturedPreview) {
        startStream(facingMode, activeDeviceId);
      }
    } else {
      stopStream();
      clearCapturedPreview();
      setCameraError(null);
      setIsStarting(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        stopStream();
        clearCapturedPreview();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, stopStream, clearCapturedPreview]);

  const handleClose = () => {
    stopStream();
    clearCapturedPreview();
    onClose();
  };

  const handleSwitchCamera = () => {
    const nextFacing: 'environment' | 'user' =
      facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextFacing);

    let nextDeviceId: string | null = null;
    if (videoDevices.length > 1) {
      const currentIdx = videoDevices.findIndex(
        (d) => d.deviceId === activeDeviceId
      );
      const nextIdx = currentIdx >= 0 ? (currentIdx + 1) % videoDevices.length : 0;
      nextDeviceId = videoDevices[nextIdx]?.deviceId || null;
      setActiveDeviceId(nextDeviceId);
    }

    startStream(nextFacing, nextDeviceId);
  };

  const handleCapture = async () => {
    const video = videoRef.current;
    if (!video || video.videoWidth <= 0 || video.videoHeight <= 0) {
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

      const finalBlob =
        blob && blob.size > 0
          ? blob
          : dataUrlToBlob(canvas.toDataURL('image/jpeg', 0.92));

      const capturedFile = new File(
        [finalBlob],
        `waste-photo-${Date.now()}.jpg`,
        { type: 'image/jpeg' }
      );

      // Stop live camera tracks while reviewing captured frame
      stopStream();
      const previewUrl = URL.createObjectURL(capturedFile);
      setCapturedPreview({ file: capturedFile, url: previewUrl });
    } catch {
      setCameraError(
        'Failed to capture photo from camera. Please try again or upload an image instead.'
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

  const handleRetake = () => {
    clearCapturedPreview();
    startStream(facingMode, activeDeviceId);
  };

  const handleConfirmCapture = () => {
    if (!capturedPreview) return;
    const fileToSend = capturedPreview.file;
    stopStream();
    clearCapturedPreview();
    onClose();
    onCaptureFile(fileToSend);
  };

  if (!isOpen) return null;

  const canSwitchCamera = videoDevices.length > 1 || isMobileDevice();

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Live Waste Camera"
      className="fixed inset-0 z-50 bg-[#26382B]/85 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="relative w-full max-w-xl bg-white dark:bg-[#252E28] rounded-2xl overflow-hidden border border-[#DDE4CF] dark:border-[#899B76]/25 shadow-2xl flex flex-col">
        {/* Header Bar */}
        <div className="px-5 py-3.5 bg-white dark:bg-[#252E28] border-b border-[#DDE4CF] dark:border-[#899B76]/25 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[#26382B] dark:text-[#F4F3EA]">
            <Camera className="w-4 h-4 text-[#2D4534] dark:text-[#899B76]" />
            <span className="text-sm font-semibold">
              {capturedPreview ? 'Captured Photo Preview' : 'Live Waste Camera'}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {canSwitchCamera && !cameraError && !capturedPreview && (
              <button
                type="button"
                id="camera-switch-btn"
                onClick={handleSwitchCamera}
                disabled={isStarting || isCapturing}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#26382B] dark:text-[#F4F3EA] hover:bg-[#F4F3EA] dark:hover:bg-[#314137] border border-[#DDE4CF] dark:border-[#899B76]/25 inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
                title="Switch Camera"
              >
                <FlipHorizontal className="w-3.5 h-3.5 text-[#4B634B] dark:text-[#899B76]" />
                <span>Switch</span>
              </button>
            )}
            <button
              type="button"
              id="camera-close-top-btn"
              onClick={handleClose}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#4E5B51] dark:text-[#C7CFC2] hover:text-[#26382B] dark:hover:text-[#F4F3EA] hover:bg-[#F4F3EA] dark:hover:bg-[#314137] inline-flex items-center gap-1 transition-colors"
              aria-label="Close Camera"
            >
              <X className="w-4 h-4" />
              <span>Close Camera</span>
            </button>
          </div>
        </div>

        {/* Video Preview / Captured Still / Error Viewport */}
        <div className="relative w-full aspect-4/3 bg-[#1E2A22] flex items-center justify-center overflow-hidden">
          {capturedPreview ? (
            <img
              src={capturedPreview.url}
              alt="Captured waste photo preview"
              className="w-full h-full object-contain bg-[#1E2A22]"
            />
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                onLoadedMetadata={markVideoReadyIfAvailable}
                onLoadedData={markVideoReadyIfAvailable}
                onCanPlay={markVideoReadyIfAvailable}
                onPlaying={markVideoReadyIfAvailable}
                onResize={markVideoReadyIfAvailable}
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
                <div className="absolute inset-6 border border-[#E2E8D6]/70 border-dashed rounded-xl pointer-events-none flex items-end justify-center pb-3">
                  <span className="text-[#F4F3EA] text-xs font-medium bg-[#1E2A22]/75 px-3 py-1 rounded-lg">
                    Center waste item in frame
                  </span>
                </div>
              )}

              {isStarting && !cameraError && (
                <div className="absolute inset-0 bg-[#1E2A22]/85 flex flex-col items-center justify-center gap-3 text-[#F4F3EA] p-6 text-center">
                  <Loader2 className="w-7 h-7 animate-spin text-[#899B76]" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Opening camera...</p>
                    <p className="text-xs text-[#E2E8D6]/85">
                      Allow camera permission if prompted by your browser.
                    </p>
                  </div>
                </div>
              )}

              {cameraError && (
                <div className="absolute inset-0 bg-[#F4F3EA] dark:bg-[#1D241F] flex flex-col items-center justify-center p-6 sm:p-8 text-center space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-[#E2E8D6] dark:bg-[#2E3E33] text-[#26382B] dark:text-[#F4F3EA] flex items-center justify-center">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5 max-w-md">
                    <p className="text-sm font-semibold text-[#26382B] dark:text-[#F4F3EA]">
                      Camera unavailable
                    </p>
                    <p className="text-xs sm:text-sm text-[#4E5B51] dark:text-[#C7CFC2] leading-relaxed">
                      {cameraError}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => startStream(facingMode, activeDeviceId)}
                      className="px-4 py-2 rounded-lg bg-white dark:bg-[#252E28] hover:bg-[#E2E8D6] text-[#26382B] dark:text-[#F4F3EA] border border-[#DDE4CF] dark:border-[#899B76]/30 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-[#4B634B] dark:text-[#899B76]" />
                      <span>Try Again</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleClose();
                        onFallbackUpload();
                      }}
                      className="px-4 py-2 rounded-lg bg-[#2D4534] hover:bg-[#3F5B44] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Image Instead</span>
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Controls */}
        <div className="px-5 py-4 bg-[#F4F3EA] dark:bg-[#1D241F] border-t border-[#DDE4CF] dark:border-[#899B76]/25 flex flex-wrap items-center justify-between gap-3">
          {capturedPreview ? (
            <>
              <button
                type="button"
                id="camera-retake-btn"
                onClick={handleRetake}
                className="px-4 py-2.5 rounded-lg bg-white dark:bg-[#252E28] hover:bg-[#E2E8D6]/70 text-[#26382B] dark:text-[#F4F3EA] border border-[#DDE4CF] dark:border-[#899B76]/30 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <RefreshCw className="w-4 h-4 text-[#4B634B] dark:text-[#899B76]" />
                <span>Retake Photo</span>
              </button>

              <button
                type="button"
                id="camera-use-photo-btn"
                onClick={handleConfirmCapture}
                className="px-6 py-2.5 rounded-lg bg-[#2D4534] hover:bg-[#3F5B44] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <Check className="w-4 h-4" />
                <span>{confirmLabel}</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2.5 rounded-lg bg-white dark:bg-[#252E28] hover:bg-[#E2E8D6]/70 text-[#26382B] dark:text-[#F4F3EA] border border-[#DDE4CF] dark:border-[#899B76]/30 text-xs sm:text-sm font-medium transition-colors"
              >
                Close Camera
              </button>

              <button
                id="camera-shutter-btn"
                type="button"
                onClick={handleCapture}
                disabled={
                  !isVideoReady || isStarting || isCapturing || Boolean(cameraError)
                }
                className="px-6 py-2.5 rounded-lg bg-[#2D4534] hover:bg-[#3F5B44] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors"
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
            </>
          )}
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalContent, document.body);
  }
  return modalContent;
};
