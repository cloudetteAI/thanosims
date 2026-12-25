import { useEffect, useState } from "react";
import briefingPortrait from "../assets/cloudette-cyborg-briefing.jpg";
import warRoomStill from "../assets/cloudette-cyborg-war-room.jpg";
import { TerraNovaLogo } from "./TerraNovaLogo";

const SCENES = [
  {
    id: "welcome",
    kicker: "BRIEFING 01 // HOST",
    title: "Welcome to TerraNova",
    body: "I am Cloudette, your cyborg briefing officer. This one-time intro explains the 2030 TerraNova strategy loop before you write the World Charter.",
    image: warRoomStill,
    alt: "Cyborg Cloudette briefing from a holographic war-room table",
  },
  {
    id: "charter",
    kicker: "BRIEFING 02 // CHARTER",
    title: "Write the World Charter once",
    body: "Choose Global, Country, or Habitat scope, name the charter, pick a mandate, set decision heat, and lock Easy, Medium, or Hard. The live simulation stays closed until that charter launches.",
    image: briefingPortrait,
    alt: "Cyborg Cloudette explaining the required World Charter",
  },
  {
    id: "loop",
    kicker: "BRIEFING 03 // 2030 LOOP",
    title: "Run the quarter-by-quarter command loop",
    body: "After launch, solve 15 domain scenarios, answer advisor dispatches, and spend a fixed Compute, Power, Capital, and Talent pool while Happiness, Health, and Investment stay in balance.",
    image: warRoomStill,
    alt: "Holographic Earth on the command-center war table",
  },
  {
    id: "healthy",
    kicker: "BRIEFING 04 // HEALTHY WORLD",
    title: "Aim for a Healthy Environment",
    body: "Watch resource strain, cross-domain logic, inventions, and unexpected wildcards. Easy keeps clues on, Medium lets you ask, and Hard locks hints so you read the telemetry yourself.",
    image: briefingPortrait,
    alt: "Cyborg Cloudette outlining Healthy Environment rules",
  },
] as const;

const SCENE_MS = 6500;

type IntroBriefingProps = {
  onComplete: () => void;
};

export function IntroBriefing({ onComplete }: IntroBriefingProps) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const scene = SCENES[index] ?? SCENES[0];
  const last = index >= SCENES.length - 1;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (last) {
        onComplete();
        return;
      }
      setIndex((current) => Math.min(SCENES.length - 1, current + 1));
    }, SCENE_MS);
    return () => window.clearTimeout(timer);
  }, [index, last, onComplete, playing]);

  return (
    <section className="intro-briefing charter-popout" aria-labelledby="intro-briefing-title">
      <div className="popout-head">
        <div className="popout-brand">
          <TerraNovaLogo theme="light" />
        </div>
        <p className="one-time-badge">ONE-TIME INTRO BRIEFING</p>
        <h2 id="intro-briefing-title">Cyborg Cloudette explains TerraNova</h2>
        <p className="popout-lead">
          Watch the short command-center briefing, or skip straight to the required World Charter.
        </p>
      </div>

      <div className="briefing-stage">
        <img src={scene.image} alt={scene.alt} className="briefing-still" />
        <div className="briefing-caption">
          <p className="briefing-kicker">{scene.kicker}</p>
          <h3>{scene.title}</h3>
          <p>{scene.body}</p>
        </div>
      </div>

      <div className="briefing-progress" aria-hidden="true">
        {SCENES.map((item, sceneIndex) => (
          <span
            key={item.id}
            className={sceneIndex === index ? "briefing-dot current" : sceneIndex < index ? "briefing-dot done" : "briefing-dot"}
          />
        ))}
      </div>

      <div className="setup-actions">
        <button
          type="button"
          className="btn ghost"
          onClick={() => setPlaying((current) => !current)}
        >
          {playing ? "Pause briefing" : "Play briefing"}
        </button>
        <button
          type="button"
          className="btn ghost"
          disabled={index === 0}
          onClick={() => setIndex((current) => Math.max(0, current - 1))}
        >
          Back
        </button>
        {last ? (
          <button type="button" className="btn primary" onClick={onComplete}>
            Start World Charter
          </button>
        ) : (
          <button
            type="button"
            className="btn primary"
            onClick={() => setIndex((current) => Math.min(SCENES.length - 1, current + 1))}
          >
            Next scene
          </button>
        )}
        <button type="button" className="btn ghost" onClick={onComplete}>
          Skip to charter
        </button>
      </div>
    </section>
  );
}
