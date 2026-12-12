"use client";
import { useCallback, useEffect, useState } from "react";
import { FaGithub, FaInstagram, FaLinkedin } from "react-icons/fa";
import Globe from "@/components/Globe";
import { stops } from "@/data/stops";
import styles from "./page.module.css";

const newestFirst = [...stops].reverse();

export default function Home() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const toggle = useCallback((id: string) => setActiveId((current) => (current === id ? null : id)), []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className={styles.page}>
      <div className={styles.stage}>
        <Globe stops={stops} activeId={activeId} onSelect={toggle} />
      </div>

      <main className={styles.panel}>
        <header>
          <h1 className={styles.name}>Johnson Dinh</h1>
          <p className={styles.intro}>
            I turn ideas to reality through digital solutions. Spin the globe, or pick a stop to see what I did there.
          </p>
        </header>

        <ol className={styles.stops} reversed>
          {newestFirst.map((stop) => {
            const open = stop.id === activeId;
            return (
              <li key={stop.id} className={styles.stop} data-open={open || undefined}>
                <h2>
                  <button
                    type="button"
                    className={styles.stopButton}
                    aria-expanded={open}
                    aria-controls={`${stop.id}-details`}
                    onClick={() => toggle(stop.id)}
                  >
                    <span className={styles.pin} aria-hidden="true" />
                    <span className={styles.city}>{stop.city}</span>
                  </button>
                </h2>
                <div id={`${stop.id}-details`} className={styles.details} inert={!open}>
                  <div className={styles.detailsInner}>
                    {stop.entries.map((entry) => (
                      <article key={`${entry.organization}-${entry.title}`} className={styles.entry}>
                        <h3 className={styles.role}>
                          {entry.title},{" "}
                          <a href={entry.href} target="_blank" rel="noopener">{entry.organization}</a>
                        </h3>
                        <p className={styles.entryDates}>{entry.dates}</p>
                        <p className={styles.description}>{entry.description}</p>
                      </article>
                    ))}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <footer className={styles.links}>
          <a href="https://drive.google.com/file/d/1ETFy0mgbcFPT-EmCe4XoTZNHwraznsNs/view?usp=sharing" target="_blank" rel="noopener">Resume</a>
          <a href="mailto:jdinhbus@gmail.com">Email</a>
          <a className={styles.icon} href="https://github.com/jdinh-782" target="_blank" rel="noopener" aria-label="GitHub"><FaGithub /></a>
          <a className={styles.icon} href="https://www.linkedin.com/in/johnson-dinh/" target="_blank" rel="noopener" aria-label="LinkedIn"><FaLinkedin /></a>
          <a className={styles.icon} href="https://www.instagram.com/jdinh782/" target="_blank" rel="noopener" aria-label="Instagram"><FaInstagram /></a>
        </footer>
      </main>
    </div>
  );
}
