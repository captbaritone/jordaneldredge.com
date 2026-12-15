"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

export type Photo = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: ReactNode;
  credit?: string;
};

// One photo at a time in a horizontally scrolling strip that snaps to each
// photo. Native scrolling does the work: swiping on phones, trackpads and
// arrow keys (once the strip has focus) all move it, with no autoplay. The
// arrows and dots below just scroll the strip, and the current photo is read
// back from the scroll position.
//
// The visible caption sits in a fixed row under the strip, beside the
// controls. Everything tracks the scroll position continuously, so it follows
// a finger or trackpad: the outgoing caption fades out over the first half of
// a swipe and the next fades in over the second, and the active dot slides
// between dots. Each slide keeps its own caption for screen readers.
// Styles: .photo-carousel in globals.css.

// Clicking an arrow or dot glides there with this easing, rather than the
// browser's quicker built-in smooth scroll.
const GLIDE_MS = 550;
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

export default function PhotoCarousel({ photos }: { photos: Photo[] }) {
  const track = useRef<HTMLUListElement>(null);
  const glide = useRef<number | null>(null);
  // Scroll position in photos: 1.5 is halfway between the second and third.
  const [progress, setProgress] = useState(0);
  const current = Math.round(progress);

  useEffect(() => {
    const el = track.current;
    if (el == null) {
      return;
    }
    let frame: number | null = null;
    const onScroll = () => {
      frame ??= requestAnimationFrame(() => {
        frame = null;
        setProgress(el.scrollLeft / el.clientWidth);
      });
    };
    // A swipe or scroll during a glide takes over from it.
    const stopGlide = () => {
      if (glide.current != null) {
        cancelAnimationFrame(glide.current);
        glide.current = null;
        el.style.scrollSnapType = "";
      }
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("wheel", stopGlide, { passive: true });
    el.addEventListener("touchstart", stopGlide, { passive: true });
    el.addEventListener("pointerdown", stopGlide);
    return () => {
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("wheel", stopGlide);
      el.removeEventListener("touchstart", stopGlide);
      el.removeEventListener("pointerdown", stopGlide);
      if (frame != null) cancelAnimationFrame(frame);
      if (glide.current != null) cancelAnimationFrame(glide.current);
    };
  }, []);

  function go(index: number) {
    const el = track.current;
    if (el == null) {
      return;
    }
    const target = index * el.clientWidth;
    if (glide.current != null) cancelAnimationFrame(glide.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.scrollLeft = target;
      return;
    }
    // Snapping would pull the strip to the nearest photo every frame, so it's
    // off until the glide lands.
    const from = el.scrollLeft;
    const start = performance.now();
    el.style.scrollSnapType = "none";
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / GLIDE_MS);
      el.scrollLeft = from + (target - from) * easeInOutCubic(t);
      if (t < 1) {
        glide.current = requestAnimationFrame(step);
      } else {
        glide.current = null;
        el.style.scrollSnapType = "";
      }
    };
    glide.current = requestAnimationFrame(step);
  }

  return (
    <section
      className="photo-carousel"
      aria-roledescription="carousel"
      aria-label="Photos from performances"
      style={{ "--progress": progress } as CSSProperties}
    >
      <ul ref={track} className="photo-carousel-track" tabIndex={0}>
        {photos.map((photo, i) => (
          <li
            key={photo.src}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${photos.length}`}
          >
            <figure>
              <Image
                src={photo.src}
                width={photo.width}
                height={photo.height}
                alt={photo.alt}
                sizes="(max-width: 730px) 100vw, 682px"
                priority={i === 0}
              />
              <figcaption className="sr-only">
                <Caption photo={photo} />
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <div className="photo-carousel-footer">
        {/* Every caption is laid out in the same spot, so the row is as tall
            as the longest one and the page below doesn't shift. */}
        <div className="photo-carousel-captions" aria-hidden="true">
          {photos.map((photo, i) => {
            // Fully shown on its photo, gone by the halfway point either side.
            const opacity = Math.max(0, 1 - 2 * Math.abs(progress - i));
            return (
              <p
                key={photo.src}
                style={{
                  opacity,
                  visibility: opacity > 0 ? "visible" : "hidden",
                }}
              >
                <Caption photo={photo} />
              </p>
            );
          })}
        </div>
        <div className="photo-carousel-controls">
          <button
            type="button"
            aria-label="Previous photo"
            disabled={current === 0}
            onClick={() => go(current - 1)}
          >
            <Chevron direction="left" />
          </button>
          <span className="photo-carousel-dots">
            {/* The active dot, sliding with the scroll position. */}
            <span className="photo-carousel-dot-indicator" aria-hidden="true" />
            {photos.map((photo, i) => (
              <button
                key={photo.src}
                type="button"
                aria-label={`Photo ${i + 1} of ${photos.length}`}
                aria-current={i === current ? "true" : undefined}
                onClick={() => go(i)}
              />
            ))}
          </span>
          <button
            type="button"
            aria-label="Next photo"
            disabled={current === photos.length - 1}
            onClick={() => go(current + 1)}
          >
            <Chevron direction="right" />
          </button>
        </div>
      </div>
    </section>
  );
}

function Caption({ photo }: { photo: Photo }) {
  return (
    <>
      {photo.caption}
      {photo.credit != null && (
        <span className="photo-credit">Photo: {photo.credit}</span>
      )}
    </>
  );
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg width="8" height="12" viewBox="0 0 8 12" aria-hidden="true">
      <path
        d={direction === "left" ? "M6 1 1.5 6 6 11" : "M2 1l4.5 5L2 11"}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
