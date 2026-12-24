"use client";

import Image from "next/image";
import { useRef, type CSSProperties } from "react";

/** Drag to compare: rough sketch on one side, finished store on the other. */
export function Compare() {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div className="b-compare" ref={box} style={{ "--v": 0.52 } as CSSProperties}>
      <Image src="/work/rajesh-desktop.webp" alt="The finished Rajesh Renewed online store" width={1600} height={1000} sizes="(min-width: 1000px) 42vw, 92vw" />
      <Image className="is-sketch" src="/art/sketch-brown.webp" alt="A pencil sketch of the same store" width={1600} height={1000} sizes="(min-width: 1000px) 42vw, 92vw" />
      <span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6" /></svg></span>
      <input type="range" min={0} max={100} step={0.5} defaultValue={52} onChange={(e) => box.current?.style.setProperty("--v", String(Number(e.target.value) / 100))} aria-label="Slide between the rough sketch and the finished store" />
    </div>
  );
}
