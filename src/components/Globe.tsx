"use client";
import { useEffect, useRef } from "react";
import type { Stop } from "@/data/stops";
import type { GlobeScene } from "./globeScene";
import styles from "./Globe.module.css";

interface GlobeProps {
  stops: Stop[];
  activeId: string | null;
  onSelect: (id: string) => void;
}

export default function Globe({ stops, activeId, onSelect }: GlobeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<GlobeScene | null>(null);
  const activeRef = useRef(activeId);

  useEffect(() => {
    let cancelled = false;
    // Three.js loads after the page text, so the content never waits on it.
    import("./globeScene")
      .then(({ createGlobeScene }) => {
        if (cancelled || !containerRef.current || !labelRef.current) return;
        sceneRef.current = createGlobeScene({
          container: containerRef.current,
          label: labelRef.current,
          stops,
          onSelect,
        });
        sceneRef.current.setActive(activeRef.current);
        containerRef.current.dataset.ready = "true";
      })
      // Without WebGL the list of stops still carries everything.
      .catch((error) => console.warn("Globe unavailable", error));

    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [stops, onSelect]);

  useEffect(() => {
    activeRef.current = activeId;
    sceneRef.current?.setActive(activeId);
  }, [activeId]);

  return (
    <div ref={containerRef} className={styles.globe}>
      <div ref={labelRef} className={styles.label} aria-hidden="true" />
    </div>
  );
}
