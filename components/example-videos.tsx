'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Play, Volume2, X } from 'lucide-react';

const videos = [
  { src: '/examples/in-this-town.mp4', title: 'Animated stories', subtitle: 'Hook · Story · Twist', label: 'In This Town animated video' },
  { src: '/examples/in-this-town-frown.mp4', title: 'Short-form storytelling', subtitle: 'Character · Setup · Surprise', label: 'In This Town Frown animated video' },
  { src: '/examples/in-this-town-home.mp4', title: 'Suspense stories', subtitle: 'Dark visuals · Voiceover · Twist', label: "In This Town Never Say I'm Home animated video" },
];

export function ExampleVideos() {
  const [activeVideo, setActiveVideo] = useState<(typeof videos)[number] | null>(null);
  const [mounted, setMounted] = useState(false);
  const [playbackBlocked, setPlaybackBlocked] = useState(false);
  const modalVideoRef = useRef<HTMLVideoElement>(null);
  const previewVideos = useRef(new Map<string, HTMLVideoElement>());
  const visiblePreviewVideos = useRef(new Set<HTMLVideoElement>());

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const videosToObserve = Array.from(previewVideos.current.values());
    const visibleVideos = visiblePreviewVideos.current;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const video = entry.target as HTMLVideoElement;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
          visibleVideos.add(video);
          void video.play().catch(() => {});
        } else {
          visibleVideos.delete(video);
          video.pause();
          video.currentTime = 0;
        }
      });
    }, { threshold: 0.35 });

    videosToObserve.forEach((video) => observer.observe(video));
    return () => {
      observer.disconnect();
      visibleVideos.clear();
      videosToObserve.forEach((video) => video.pause());
    };
  }, []);

  useEffect(() => {
    if (!activeVideo) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') closeVideo();
    }
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeVideo]);

  function openVideo(video: (typeof videos)[number]) {
    previewVideos.current.forEach((preview) => {
      preview.pause();
      preview.muted = true;
    });
    const player = modalVideoRef.current;
    if (!player) return;

    setPlaybackBlocked(false);
    player.pause();
    player.defaultMuted = false;
    player.removeAttribute('muted');
    player.muted = false;
    player.volume = 1;
    player.src = video.src;
    const playback = player.play();
    setActiveVideo(video);
    void playback
      .then(() => setPlaybackBlocked(false))
      .catch(() => setPlaybackBlocked(true));
  }

  function closeVideo() {
    const player = modalVideoRef.current;
    player?.pause();
    player?.removeAttribute('src');
    setActiveVideo(null);
    visiblePreviewVideos.current.forEach((video) => {
      void video.play().catch(() => {});
    });
  }

  return (
    <>
      <div className="example-grid">
        {videos.map((video) => (
          <article className="example-video" key={video.src}>
            <div className="example-video-frame">
              <video
                ref={(element) => {
                  if (element) previewVideos.current.set(video.src, element);
                  else previewVideos.current.delete(video.src);
                }}
                src={video.src}
                muted
                loop
                playsInline
                preload="metadata"
                aria-label={video.label}
              />
              <button
                className="example-sound-button"
                type="button"
                onClick={() => openVideo(video)}
                aria-label={`Play ${video.title} with sound`}
              >
                <Play size={12} fill="currentColor" />
                Tap for sound
              </button>
              <span className="example-video-caption">{video.title}</span>
            </div>
            <b>{video.title}</b>
            <small>{video.subtitle}</small>
          </article>
        ))}
      </div>
      {mounted && createPortal(
        <div
          className="example-modal-backdrop"
          hidden={!activeVideo}
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeVideo();
          }}
        >
          <section className="example-modal" role="dialog" aria-modal="true" aria-label={activeVideo?.title ?? 'Video player'}>
            <button
              className="example-modal-close"
              type="button"
              onClick={closeVideo}
              aria-label="Close video"
            >
              <X size={20} />
            </button>
            <video
              ref={modalVideoRef}
              className="example-modal-video"
              controls={Boolean(activeVideo)}
              loop={Boolean(activeVideo)}
              playsInline
              preload={activeVideo ? 'auto' : 'none'}
              muted={false}
              onPlay={() => setPlaybackBlocked(false)}
              onError={() => setPlaybackBlocked(true)}
            />
            {playbackBlocked && activeVideo && (
              <button
                className="example-modal-play"
                type="button"
                onClick={() => {
                  const player = modalVideoRef.current;
                  if (player) {
                    player.muted = false;
                    player.volume = 1;
                    void player.play()
                      .then(() => setPlaybackBlocked(false))
                      .catch(() => setPlaybackBlocked(true));
                  }
                }}
              >
                <Play size={15} fill="currentColor" />
                Play with sound
              </button>
            )}
            {activeVideo && <div className="example-modal-title">
              <Volume2 size={17} />
              <span>{activeVideo.title}</span>
            </div>}
            {playbackBlocked && <p className="example-modal-hint">Tap “Play with sound” to start, and check your device volume.</p>}
          </section>
        </div>,
        document.body,
      )}
    </>
  );
}
