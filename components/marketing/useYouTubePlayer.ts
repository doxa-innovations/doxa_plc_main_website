"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * The YouTube IFrame Player API, wrapped so a branded control bar can drive it
 * the same way it drove a <video> element.
 *
 * Why an iframe at all: YouTube exposes no supported way to read the media
 * stream directly, and pulling one out anyway breaks their terms and stops
 * working whenever they change the format. The iframe is the only legitimate
 * transport. What it does not have to be is YouTube-SHAPED — `controls: 0`
 * removes their chrome completely and every control is re-exposed as a method
 * here, so the player the visitor sees is ours.
 *
 * Nothing is requested from Google until `activate()` runs. The API script,
 * the iframe, and every cookie YouTube would set are all deferred to a real
 * click on the play button, so a visitor who never plays the video is never
 * exposed to it. That is the privacy answer as much as the performance one:
 * see the consent notes in CLAUDE.md before changing it to load eagerly.
 */

interface YTPlayer {
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  mute(): void;
  unMute(): void;
  isMuted(): boolean;
  getCurrentTime(): number;
  getDuration(): number;
  destroy(): void;
  getVolume(): number;
  setVolume(volume: number): void;
}

const RESOLUTIONS: Record<string, string> = {
  tiny: "144p",
  small: "240p",
  medium: "360p",
  large: "480p",
  hd720: "720p",
  hd1080: "1080p",
  hd1440: "1440p",
  hd2160: "2160p",
};

interface YTPlayerEvent {
  data: number;
  target: YTPlayer;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: HTMLElement,
        opts: {
          videoId: string;
          host?: string;
          width?: string;
          height?: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (e: YTPlayerEvent) => void;
            onError?: () => void;
            onPlaybackQualityChange?: (e: { data: string }) => void;
            onStateChange?: (e: YTPlayerEvent) => void;
          };
        },
      ) => YTPlayer;
      PlayerState: { PLAYING: number; PAUSED: number; ENDED: number };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

/**
 * One script for the whole page, however many players are on it.
 *
 * `onYouTubeIframeAPIReady` is a SINGLE global callback, so a second player
 * that overwrote it would silently cancel the first. The promise is resolved
 * once and every player awaits the same one.
 */
let apiPromise: Promise<void> | null = null;

function loadIframeApi(): Promise<void> {
  if (apiPromise) return apiPromise;

  apiPromise = new Promise<void>((resolve, reject) => {
    if (window.YT?.Player) {
      resolve();
      return;
    }
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve();
    };
    const script = document.createElement("script");
    // The API script itself only exists on youtube.com. The PLAYER is pointed
    // at youtube-nocookie.com below, which is the part that governs what gets
    // stored on the visitor's device.
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = () => {
      script.remove();
      apiPromise = null;
      reject(new Error("YouTube could not load"));
    };
    document.head.appendChild(script);
  });

  return apiPromise;
}

export interface YouTubeController {
  /** Attach to the element the iframe replaces. */
  containerRef: React.RefObject<HTMLDivElement | null>;
  /** True once the visitor has asked for the video and the iframe exists. */
  activated: boolean;
  playing: boolean;
  muted: boolean;
  quality: string;
  error: boolean;
  ready: boolean;
  current: number;
  duration: number;
  activate: () => void;
  toggle: () => void;
  stop: () => void;
  toggleMute: () => void;
  seek: (seconds: number) => void;
}

export function useYouTubePlayer(videoId: string): YouTubeController {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);

  const [activated, setActivated] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [quality, setQuality] = useState("");
  const [error, setError] = useState(false);
  const [ready, setReady] = useState(false);
  // Commands cross an iframe boundary. A synchronous isMuted() after mute()
  // returns the previous value. Keep intent separate until the player confirms.
  const requestedMute = useRef<boolean | null>(null);
  const audioTimer = useRef<number | undefined>(undefined);
  const syncAudio = useCallback((player: YTPlayer) => {
    if (requestedMute.current === null) {
      setMuted(player.isMuted() || player.getVolume() === 0);
    }
  }, []);
  const applyAudio = useCallback((player: YTPlayer, mute: boolean) => {
    window.clearTimeout(audioTimer.current);
    requestedMute.current = mute;
    setMuted(mute);
    if (mute) player.mute();
    else {
      if (player.getVolume() === 0) player.setVolume(75);
      player.unMute();
    }
    let attempts = 0;
    function confirm() {
      if (playerRef.current !== player || requestedMute.current !== mute)
        return;
      const actual = player.isMuted() || player.getVolume() === 0;
      if (actual === mute || ++attempts >= 10) {
        requestedMute.current = null;
        setMuted(actual);
      } else audioTimer.current = window.setTimeout(confirm, 120);
    }
    audioTimer.current = window.setTimeout(confirm, 120);
  }, []);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);

  const activate = useCallback(() => {
    if (activated) return;
    setActivated(true);

    void loadIframeApi()
      .then(() => {
        const host = containerRef.current;
        if (!host || !window.YT || playerRef.current) return;

        const mount = document.createElement("div");
        host.replaceChildren(mount);
        playerRef.current = new window.YT.Player(mount, {
          videoId,
          host: "https://www.youtube-nocookie.com",
          // The API REPLACES the container element with the iframe, so the
          // container's own classes are gone by the time it renders. Sizing has
          // to come through here; the wrapper around it is what positions it.
          width: "100%",
          height: "100%",
          playerVars: {
            // No YouTube chrome: our control bar is the only UI.
            controls: 0,
            // No related-video grid at the end, no keyboard shortcuts fighting
            // ours, no annotations, no fullscreen button we did not draw.
            rel: 0,
            disablekb: 1,
            iv_load_policy: 3,
            fs: 0,
            playsinline: 1,
            // The click that activated the player is the user gesture that makes
            // this allowed. If a browser refuses it anyway the play button simply
            // stays up, which is a safe failure.
            autoplay: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (e) => {
              setDuration(e.target.getDuration());
              setReady(true);
              if (requestedMute.current !== null)
                applyAudio(e.target, requestedMute.current);
              else syncAudio(e.target);
              e.target.playVideo();
            },
            // YouTube selects the stream from connection and rendered size.
            onPlaybackQualityChange: ({ data }) =>
              setQuality(RESOLUTIONS[data] ?? ""),
            onError: () => {
              setPlaying(false);
              setError(true);
            },
            onStateChange: (e) => {
              const state = window.YT?.PlayerState;
              if (!state) return;
              setPlaying(e.data === state.PLAYING);
              if (e.data === state.PLAYING || e.data === state.ENDED) {
                setDuration(e.target.getDuration());
                syncAudio(e.target);
              }
            },
          },
        });
      })
      .catch(() => {
        if (containerRef.current) setError(true);
      });
  }, [activated, videoId, applyAudio, syncAudio]);

  useEffect(() => {
    if (!activated || ready || error) return;
    const timer = window.setTimeout(() => setError(true), 15000);
    return () => window.clearTimeout(timer);
  }, [activated, ready, error]);

  // The IFrame API has no `timeupdate` event, so the scrubber is polled. Only
  // while playing — a paused player's time cannot move on its own.
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      setCurrent(player.getCurrentTime());
      syncAudio(player);
      const d = player.getDuration();
      if (d) setDuration(d);
    }, 250);
    return () => window.clearInterval(id);
  }, [playing, syncAudio]);

  useEffect(() => {
    return () => {
      window.clearTimeout(audioTimer.current);
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, [error]);

  const toggle = useCallback(() => {
    const player = playerRef.current;
    if (!player) {
      activate();
      return;
    }
    if (!ready) return;
    if (playing) player.pauseVideo();
    else player.playVideo();
  }, [activate, playing, ready]);

  const stop = useCallback(() => {
    const player = playerRef.current;
    if (!player || !ready) return;
    player.pauseVideo();
    player.seekTo(0, true);
    setCurrent(0);
  }, [ready]);

  const toggleMute = useCallback(() => {
    const player = playerRef.current;
    const next = !(requestedMute.current ?? muted);
    if (player && ready) applyAudio(player, next);
    else {
      // A visitor may choose muted playback before pressing play.
      requestedMute.current = next;
      setMuted(next);
    }
  }, [applyAudio, muted, ready]);

  const seek = useCallback(
    (seconds: number) => {
      const player = playerRef.current;
      if (!player || !ready) return;
      player.seekTo(seconds, true);
      setCurrent(seconds);
    },
    [ready],
  );

  return {
    containerRef,
    activated,
    playing,
    muted,
    quality,
    error,
    ready,
    current,
    duration,
    activate,
    toggle,
    stop,
    toggleMute,
    seek,
  };
}
