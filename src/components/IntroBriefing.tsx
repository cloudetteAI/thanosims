import { useEffect, useRef, useState } from "react";
import warRoomStill from "../assets/cloudette-cyborg-war-room.jpg";
import introVideo from "../assets/terranova-intro.mp4";
import { TerraNovaLogo } from "./TerraNovaLogo";

const TRANSCRIPT =
  "Welcome to TerraNova. Choose your world, make decisions on how to allocate resources, invent bold breakthroughs, and engineer a healthy environment. Ready to launch?";

type IntroBriefingProps = {
  onComplete: () => void;
};

export function IntroBriefing({ onComplete }: IntroBriefingProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [started, setStarted] = useState(false);
  const [ended, setEnded] = useState(false);
  const [mutedPreview, setMutedPreview] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onPlay = () => {
      setStarted(true);
      setEnded(false);
      setMutedPreview(video.muted);
    };
    const onEnded = () => {
      setEnded(true);
    };

    video.addEventListener("play", onPlay);
    video.addEventListener("ended", onEnded);
    return () => {
      video.removeEventListener("play", onPlay);
      video.removeEventListener("ended", onEnded);
    };
  }, []);

  const playVideo = async (muted: boolean) => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = muted;
    try {
      await video.play();
    } catch {
      // Native controls remain available if playback is blocked.
    }
  };

  const replayVideo = async () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    await playVideo(false);
  };

  return (
    <section className="intro-briefing charter-popout" aria-labelledby="intro-briefing-title">
      <div className="popout-head">
        <div className="popout-brand">
          <TerraNovaLogo theme="light" />
        </div>
        <p className="one-time-badge">ONE-TIME INTRO BRIEFING</p>
        <h2 id="intro-briefing-title">Cyborg Cloudette explains TerraNova</h2>
        <p className="popout-lead">
          Play the 10-second briefing with sound, preview it muted, or skip to the World Charter.
        </p>
      </div>

      <div className="briefing-stage">
        <div className="briefing-video-frame">
          <video
            ref={videoRef}
            className="briefing-video"
            playsInline
            controls
            preload="metadata"
            poster={warRoomStill}
            aria-label="Cyborg Cloudette TerraNova intro briefing"
          >
            <source src={introVideo} type="video/mp4" />
          </video>
        </div>
        <div className="briefing-caption">
          <p className="briefing-kicker">BRIEFING // HOST</p>
          <h3>Welcome to TerraNova</h3>
          <p>{TRANSCRIPT}</p>
          {mutedPreview && started && !ended ? (
            <p className="briefing-mute-note">Muted preview is playing. Use Play with sound to hear Cloudette.</p>
          ) : null}
        </div>
      </div>

      <div className="setup-actions">
        <button type="button" className="btn primary" onClick={() => void playVideo(false)}>
          Play with sound
        </button>
        <button type="button" className="btn ghost briefing-charter-btn" onClick={onComplete}>
          Skip to charter
        </button>
        <button type="button" className="btn ghost" onClick={() => void playVideo(true)}>
          Muted preview
        </button>
        <button
          type="button"
          className="btn ghost"
          disabled={!started}
          onClick={() => void replayVideo()}
        >
          Replay
        </button>
        {ended ? (
          <button type="button" className="btn primary briefing-charter-btn" onClick={onComplete}>
            Continue to charter
          </button>
        ) : null}
      </div>
    </section>
  );
}
