import { useEffect, useState } from "react";
import { artUrl } from "../lib/art";

export function CinematicStory({
  kicker,
  title,
  image,
  alt,
  lines,
  actionLabel,
  skipLabel = "Пропустить рассказ",
  tone = "story",
  onDone,
}: {
  kicker: string;
  title: string;
  image: string;
  alt: string;
  lines: string[];
  actionLabel: string;
  skipLabel?: string;
  tone?: "story" | "boss" | "rank";
  onDone: () => void;
}) {
  const [shown, setShown] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setShown(lines.length);
      setReady(true);
      return;
    }

    const timers = lines.map((_, index) =>
      window.setTimeout(() => setShown(index + 1), 800 + index * 1350),
    );
    const done = window.setTimeout(() => setReady(true), 800 + lines.length * 1350);
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      window.clearTimeout(done);
    };
  }, [lines]);

  function revealAll() {
    setShown(lines.length);
    setReady(true);
  }

  return (
    <div className={`story-stage enter-fade story-stage-${tone}`}>
      <img className="story-stage-art" src={artUrl(image)} alt={alt} />
      <div className="story-stage-veil" />
      <section className="story-stage-copy">
        <p className="system-kicker story-beat" style={{ animationDelay: "0.15s" }}>
          {kicker}
        </p>
        <h1 className="story-beat" style={{ animationDelay: "0.45s" }}>
          {title}
        </h1>
        <div className="story-copy">
          {lines.map((line, index) => (
            <p key={line} className={index < shown ? "story-line is-visible" : "story-line"}>
              {line}
            </p>
          ))}
        </div>
        <div className="story-actions">
          {ready ? (
            <button className="btn btn-solid" type="button" onClick={onDone}>
              {actionLabel}
            </button>
          ) : (
            <button className="btn" type="button" onClick={revealAll}>
              {skipLabel}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
