"use client";
import { useState } from "react";
import { Play } from "lucide-react";

const footage = [
  "/assets/home/hero/videos/axivon-home-hero-01-team.mp4",
  "/assets/home/hero/videos/axivon-home-hero-02-collaboration.mp4",
  "/assets/home/hero/videos/axivon-home-hero-04-coding.mp4",
];

export default function HeroFilm() {
  const [index, setIndex] = useState<number | null>(null);
  if (index === null) return (
    <button className="public-hero__play" onClick={() => setIndex(0)} type="button">
      <Play size={15} aria-hidden="true" fill="currentColor" /> Watch our team
    </button>
  );
  return <video key={index} src={footage[index]} autoPlay muted playsInline controls aria-label="Axivon engineering team at work"
    onEnded={() => setIndex(index + 1 < footage.length ? index + 1 : null)} onError={() => setIndex(null)} />;
}
