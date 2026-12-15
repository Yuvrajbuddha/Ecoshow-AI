import React, { useEffect, useRef, useState } from 'react';

export interface HeroVideoBackgroundProps {
  /** True 4K UHD (3840x2160) high-bitrate H.264 MP4 source for large & HiDPI desktop displays */
  desktop4kMp4Src?: string;
  /** High-bitrate Full HD (1920x1080) VP9 WebM source supersampled from 4K */
  desktopWebmSrc?: string;
  /** High-bitrate Full HD (1920x1080) H.264 MP4 source supersampled from 4K */
  desktopMp4Src?: string;
  /** Optimized HD (1280x720) H.264 MP4 source for mobile viewports */
  mobileMp4Src?: string;
  /** High-resolution WebP first-frame poster matching frame 0 of the video */
  posterWebpSrc?: string;
  /** High-resolution JPEG first-frame poster matching frame 0 of the video */
  posterSrc?: string;
  /** High-resolution static fallback image sources */
  fallbackAvifSrcSet: string;
  fallbackWebpSrcSet: string;
  fallbackJpgSrcSet: string;
  fallbackJpgSrc: string;
  /** Optional ref attached to the media layer wrapper (e.g., for subtle desktop parallax) */
  mediaWrapperRef?: React.RefObject<HTMLDivElement | null>;
}

type VideoQualityTier = '4k' | '1080' | '720';

interface NavigatorConnection {
  saveData?: boolean;
  effectiveType?: string;
  downlink?: number;
}

const DEFAULT_DESKTOP_4K_MP4 = '/videos/hero-forest-drone-4k.mp4';
const DEFAULT_DESKTOP_WEBM = '/videos/hero-forest-drone-1080.webm';
const DEFAULT_DESKTOP_MP4 = '/videos/hero-forest-drone-1080.mp4';
const DEFAULT_MOBILE_MP4 = '/videos/hero-forest-drone-720.mp4';
const DEFAULT_POSTER_WEBP = '/videos/hero-forest-drone-poster.webp';
const DEFAULT_POSTER_JPG = '/videos/hero-forest-drone-poster.jpg';

const getConnection = (): NavigatorConnection | undefined => {
  if (typeof navigator === 'undefined') return undefined;
  return (navigator as Navigator & { connection?: NavigatorConnection }).connection;
};

const isConstrainedNetwork = (): boolean => {
  const conn = getConnection();
  if (!conn) return false;
  if (conn.saveData) return true;
  return conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g';
};

const selectVideoTier = (): VideoQualityTier => {
  if (typeof window === 'undefined') return '1080';
  const width = window.innerWidth;
  if (width < 768) return '720';

  const conn = getConnection();
  const isSlowFor4k =
    conn?.effectiveType === '3g' ||
    (typeof conn?.downlink === 'number' && conn.downlink > 0 && conn.downlink < 5);

  const dpr = window.devicePixelRatio || 1;
  if (!isSlowFor4k && (width >= 1440 || (width >= 1200 && dpr >= 1.5))) {
    return '4k';
  }
  return '1080';
};

/**
 * Full-viewport ambient 4K aerial drone video background with:
 * - Adaptive 4K UHD (3840x2160) / 1080p high-bitrate WebM & MP4 / 720p mobile delivery
 * - Instant zero-CLS first-frame 4K poster & static high-resolution fallback layer
 * - Pure unfiltered native video clarity (no artificial CSS sharpening/blur)
 * - Automatic prefers-reduced-motion & Save-Data static fallback
 * - Autoplay policy recovery & offscreen/background-tab pausing
 */
export const HeroVideoBackground: React.FC<HeroVideoBackgroundProps> = ({
  desktop4kMp4Src = DEFAULT_DESKTOP_4K_MP4,
  desktopWebmSrc = DEFAULT_DESKTOP_WEBM,
  desktopMp4Src = DEFAULT_DESKTOP_MP4,
  mobileMp4Src = DEFAULT_MOBILE_MP4,
  posterWebpSrc = DEFAULT_POSTER_WEBP,
  posterSrc = DEFAULT_POSTER_JPG,
  fallbackAvifSrcSet,
  fallbackWebpSrcSet,
  fallbackJpgSrcSet,
  fallbackJpgSrc,
  mediaWrapperRef,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [qualityTier, setQualityTier] = useState<VideoQualityTier>(() => selectVideoTier());
  const [saveDataMode] = useState<boolean>(() => isConstrainedNetwork());
  const [videoReady, setVideoReady] = useState(false);
  const [videoUnavailable, setVideoUnavailable] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);

  // Reactively track prefers-reduced-motion changes
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      if (e.matches) {
        setVideoReady(false);
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Re-evaluate optimal video tier when crossing responsive breakpoints
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleResize = () => {
      const next = selectVideoTier();
      setQualityTier((prev) => (prev === next ? prev : next));
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const hasVideoSources = Boolean(desktop4kMp4Src || desktopWebmSrc || desktopMp4Src || mobileMp4Src);
  const shouldRenderVideo =
    !reducedMotion && !saveDataMode && !videoUnavailable && hasVideoSources;

  // Enforce muted autoplay across Safari/iOS/Chrome & pause when scrolled offscreen or tab hidden
  useEffect(() => {
    if (!shouldRenderVideo) return;
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;

    const tryPlay = () => {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err: unknown) => {
          const name = (err as { name?: string })?.name;
          if (name === 'NotAllowedError' || name === 'NotSupportedError') {
            setVideoUnavailable(true);
            setVideoReady(false);
          }
        });
      }
    };

    tryPlay();

    const handleVisibilityChange = () => {
      if (document.hidden) {
        video.pause();
      } else {
        tryPlay();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined' && containerRef.current) {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          if (entry.isIntersecting && !document.hidden) {
            tryPlay();
          } else {
            video.pause();
          }
        },
        { threshold: 0.05 }
      );
      observer.observe(containerRef.current);
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      observer?.disconnect();
    };
  }, [shouldRenderVideo, qualityTier]);

  const handleMediaError = () => {
    // If 4K stream fails on a constrained decoder, gracefully step down to 1080p before falling back to static image
    if (qualityTier === '4k' && (desktopWebmSrc || desktopMp4Src)) {
      setVideoReady(false);
      setQualityTier('1080');
      return;
    }
    setVideoUnavailable(true);
    setVideoReady(false);
  };

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#26382B]"
    >
      <div
        ref={mediaWrapperRef}
        className="relative w-full h-full will-change-transform"
      >
        {/* Instant 4K first-frame poster & static fallback layer (zero layout shift, seamless handoff to video) */}
        {!posterFailed && (posterWebpSrc || posterSrc) ? (
          <picture className="block w-full h-full">
            {posterWebpSrc && <source type="image/webp" srcSet={posterWebpSrc} />}
            <img
              src={posterSrc || fallbackJpgSrc}
              width={3840}
              height={2160}
              alt=""
              loading="eager"
              decoding="async"
              fetchPriority="high"
              onError={() => setPosterFailed(true)}
              className="w-full h-full object-cover object-center"
            />
          </picture>
        ) : (
          <picture className="block w-full h-full">
            <source type="image/avif" srcSet={fallbackAvifSrcSet} sizes="100vw" />
            <source type="image/webp" srcSet={fallbackWebpSrcSet} sizes="100vw" />
            <img
              src={fallbackJpgSrc}
              srcSet={fallbackJpgSrcSet}
              sizes="100vw"
              width={3840}
              height={2160}
              alt=""
              loading="eager"
              decoding="async"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          </picture>
        )}

        {/* Full-screen 4K / HD ambient aerial drone video (unfiltered native clarity) */}
        {shouldRenderVideo && (
          <video
            key={`hero-video-${qualityTier}`}
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster={posterSrc}
            controls={false}
            disablePictureInPicture
            disableRemotePlayback
            tabIndex={-1}
            aria-hidden="true"
            onPlaying={() => setVideoReady(true)}
            onCanPlay={() => setVideoReady(true)}
            onError={handleMediaError}
            className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500 ease-out ${
              videoReady ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {qualityTier === '720' && (
              <source
                src={mobileMp4Src || desktopMp4Src}
                type="video/mp4"
                onError={handleMediaError}
              />
            )}

            {qualityTier === '1080' && (
              <>
                {desktopWebmSrc && (
                  <source
                    src={desktopWebmSrc}
                    type="video/webm"
                    onError={!desktopMp4Src ? handleMediaError : undefined}
                  />
                )}
                {desktopMp4Src && (
                  <source
                    src={desktopMp4Src}
                    type="video/mp4"
                    onError={handleMediaError}
                  />
                )}
              </>
            )}

            {qualityTier === '4k' && (
              <>
                {desktop4kMp4Src && (
                  <source
                    src={desktop4kMp4Src}
                    type="video/mp4"
                    onError={!desktopWebmSrc && !desktopMp4Src ? handleMediaError : undefined}
                  />
                )}
                {desktopWebmSrc && (
                  <source
                    src={desktopWebmSrc}
                    type="video/webm"
                    onError={!desktopMp4Src ? handleMediaError : undefined}
                  />
                )}
                {desktopMp4Src && (
                  <source
                    src={desktopMp4Src}
                    type="video/mp4"
                    onError={handleMediaError}
                  />
                )}
              </>
            )}
          </video>
        )}
      </div>

      {/* Subtle warm cream atmospheric readability overlay — keeps forest & mountains crisp while maintaining text contrast */}
      <div className="hero-wallpaper-scrim absolute inset-0" />

      {/* Gentle top atmospheric veil so transparent navigation links read crisply */}
      <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#F4F3EA]/72 via-[#F4F3EA]/32 to-transparent dark:from-[#161E19]/75 dark:via-[#161E19]/35 dark:to-transparent" />

      {/* Soft bottom transition into the warm cream content sections below */}
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#F4F3EA]/80 via-[#F4F3EA]/22 to-transparent dark:from-[#1D241F]/90 dark:via-[#1D241F]/30 dark:to-transparent" />
    </div>
  );
};
