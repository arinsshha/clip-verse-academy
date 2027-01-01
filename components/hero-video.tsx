'use client';

import { useEffect, useRef } from 'react';

type HeroVideoProps = {
  src: string;
  poster: string;
  label: string;
};

export function HeroVideo({ src, poster, label }: HeroVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const sourceObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          if (!video.src && video.dataset.src) video.src = video.dataset.src;
          sourceObserver.unobserve(video);
        }
      });
    }, { rootMargin: '400px 0px' });
    const playbackObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          if (!video.src && video.dataset.src) video.src = video.dataset.src;
          void video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    });

    sourceObserver.observe(video);
    playbackObserver.observe(video);
    return () => {
      sourceObserver.disconnect();
      playbackObserver.disconnect();
      video.pause();
    };
  }, []);

  return (
    <video
      ref={videoRef}
      className="hero-media-video"
      data-src={src}
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
    />
  );
}
