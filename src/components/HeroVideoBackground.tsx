import React, { useEffect, useRef, useState } from 'react';

export interface HeroVideoBackgroundProps {
  /** Optimized Full HD WebM source (VP9) for modern desktop browsers */
  desktopWebmSrc?: string;
  /** Optimized Full HD MP4 source (H.264) for desktop browsers */
  desktopMp4Src?: string;
  /** Lightweight 720p MP4 source (H.264) for mobile viewports */
  mobileMp4Src?: string;
  /** First-frame poster image displayed while the video buffers */
  posterSrc?: string;
  /** High-resolution static fallback image sources */
  fallbackAvifSrcSet: string;
  fallbackWebpSrcSet: string;
  fallbackJpgSrcSet: string;
  fallbackJpgSrc: string;
  /** Optional ref attached to the media layer wrapper (e.g., for subtle desktop parallax) */
  mediaWrapperRef?: React.RefObject<HTMLDivElement | null>;
}

interface NavigatorConnection {
  saveData?: boolean;
  effectiveType?: string;
}

const DEFAULT_DESKTOP_WEBM = '/videos/hero-forest-drone-1080.webm';
const DEFAULT_DESKTOP_MP4 = '/videos/hero-forest-drone-1080.mp4';
const DEFAULT_MOBILE_MP4 = '/videos/hero-forest-drone-720.mp4';
const DEFAULT_POSTER = '/videos/hero-forest-drone-poster.jpg';

const isConstrainedNetwork = (): boolean => {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as Navigator & { connection?: NavigatorConnection }).connection;
  if (!conn) return false;
  if (conn.saveData) return true;
  return conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g';
};

/**
 * Full-viewport ambient drone video background with:
 * - Instant zero-CLS high-resolution static fallback & poster layer
 * - Seamless fade-in once video playback begins
 * - Responsive desktop (1080p WebM/H.264) vs mobile (720p H.264) sources
 * - Automatic prefers-reduced-motion & Save-Data static fallback
 * - Autoplay policy fallback & viewport/tab visibility pause for low CPU/battery usage
 */
export const HeroVideoBackground: React.FC<HeroVideoBackgroundProps> = ({
  desktopWebmSrc = DEFAULT_DESKTOP_WEBM,
  desktopMp4Src = DEFAULT_DESKTOP_MP4,
  mobileMp4Src = DEFAULT_MOBILE_MP4,
  posterSrc = DEFAULT_POSTER,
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

  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(max-width: 767px)').matches;
  });

  const [saveDataMode] = useState<boolean>(() => isConstrainedNetwork());
  const [videoReady, setVideoReady] = useState(false);
  const [videoUnavailable, setVideoUnavailable] = useState(false);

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

  // Track viewport size so mobile devices load the compact 720p video stream
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobileViewport(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const hasVideoSources = Boolean(
    isMobileViewport ? mobileMp4Src || desktopMp4Src : desktopWebmSrc || desktopMp4Src
  );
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
          // If autoplay is strictly blocked by Low Power Mode / browser policy, fall back cleanly to static photo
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
  }, [shouldRenderVideo, isMobileViewport]);

  const handleMediaError = () => {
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
        {/* High-resolution static fallback layer (instant first paint, zero CLS, reduced-motion & offline fallback) */}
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
            className="w-full h-full object-cover object-center brightness-[0.96] contrast-[1.02]"
          />
        </picture>

        {/* Full-screen ambient aerial drone video */}
        {shouldRenderVideo && (
          <video
            key={isMobileViewport ? 'hero-video-mobile' : 'hero-video-desktop'}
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
            className={`absolute inset-0 w-full h-full object-cover object-center brightness-[0.97] contrast-[1.03] transition-opacity duration-700 ease-out ${
              videoReady ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {isMobileViewport ? (
              <source
                src={mobileMp4Src || desktopMp4Src}
                type="video/mp4"
                onError={handleMediaError}
              />
            ) : (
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
          </video>
        )}
      </div>

      {/* Subtle warm cream atmospheric readability overlay — keeps forest & fog rich and prominent */}
      <div className="hero-wallpaper-scrim absolute inset-0" />

      {/* Gentle top atmospheric mist veil so transparent navigation links read crisply */}
      <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#F4F3EA]/72 via-[#F4F3EA]/32 to-transparent dark:from-[#161E19]/75 dark:via-[#161E19]/35 dark:to-transparent" />

      {/* Soft bottom transition into the warm cream content sections below */}
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#F4F3EA]/80 via-[#F4F3EA]/22 to-transparent dark:from-[#1D241F]/90 dark:via-[#1D241F]/30 dark:to-transparent" />
    </div>
  );
};
