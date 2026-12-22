"use client";

import React, { useState } from "react";
import styles from "./StudioOperations3D.module.css";

interface StageSpec {
  id: string;
  label: string;
  method: string;
  accentColor: string;
}

const PIPELINE_STAGES: StageSpec[] = [
  {
    id: "design",
    label: "Design",
    method: "System Mapping & Wireframes",
    accentColor: "#9A5B3A",
  },
  {
    id: "code",
    label: "Code",
    method: "First-Principles Engineering",
    accentColor: "#2F4F46",
  },
  {
    id: "verify",
    label: "Verify",
    method: "QA, WCAG 2.2 AA & Speed Audits",
    accentColor: "#5C5346",
  },
  {
    id: "deploy",
    label: "Deploy",
    method: "Zero-Downtime Handover",
    accentColor: "#2F4F46",
  },
];

export default function StudioOperations3D() {
  const [activeId, setActiveId] = useState<string>("code");
  const activeIdx = PIPELINE_STAGES.findIndex((s) => s.id === activeId);
  const current = PIPELINE_STAGES[activeIdx] ?? PIPELINE_STAGES[1];

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      setActiveId(PIPELINE_STAGES[(idx + 1) % PIPELINE_STAGES.length].id);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      setActiveId(
        PIPELINE_STAGES[(idx - 1 + PIPELINE_STAGES.length) % PIPELINE_STAGES.length].id
      );
    }
  };

  return (
    <figure className={styles.frame} aria-label="Studio engineering operations diagram">
      {/* Top Blueprint Tag & Interactive Pipeline Tabs */}
      <div className={styles.topBar}>
        <div className={styles.blueprintTag}>
          <div>AXV-2027 //</div>
          <div>STUDIO_OPERATIONS_01</div>
        </div>

        <div
          role="tablist"
          aria-label="Engineering workflow stages"
          className={styles.pipelineTabs}
        >
          {PIPELINE_STAGES.map((stage, idx) => {
            const isActive = stage.id === activeId;
            return (
              <span key={stage.id} className={styles.pipeStepWrap}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="studio-ops-spec"
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActiveId(stage.id)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  className={`${styles.pipeBtn} ${isActive ? styles.pipeBtnActive : ""}`}
                >
                  {stage.label}
                </button>
                {idx < PIPELINE_STAGES.length - 1 && (
                  <span aria-hidden="true" className={styles.pipeArrow} />
                )}
              </span>
            );
          })}
        </div>
      </div>

      {/* Isometric Cutaway Studio Room */}
      <div className={styles.stage} aria-hidden="true">
        <div
          className={styles.room}
          style={{
            transform: `translate3d(-16px, ${32 - activeIdx * 2}px, 0) scale(0.92) rotateX(55deg) rotateZ(-42deg)`,
          }}
        >
          {/* Floor */}
          <div className={styles.floor}>
            <div className={styles.floorEdgeFront} />
            <div className={styles.floorEdgeRight} />

            {/* Rolled blueprint sheet on floor */}
            <div className={styles.blueprintSheet}>
              <svg viewBox="0 0 110 64" className="h-full w-full" fill="none">
                <rect x="4" y="4" width="46" height="56" stroke="#2F4F46" strokeOpacity="0.45" strokeWidth="1" />
                <rect x="58" y="4" width="48" height="24" stroke="#9A5B3A" strokeOpacity="0.5" strokeWidth="1" />
                <rect x="58" y="34" width="48" height="26" stroke="#2F4F46" strokeOpacity="0.35" strokeWidth="1" />
                <path d="M50 32H58" stroke="#9A5B3A" strokeWidth="1" />
              </svg>
            </div>
            <div className={styles.blueprintRoll} />
          </div>

          {/* Back Plaster Wall with Pipeline Rack Modules */}
          <div className={styles.wallBack}>
            <svg viewBox="0 0 240 112" className="h-full w-full" fill="none">
              {/* Wall architecture board */}
              <rect x="18" y="18" width="90" height="58" rx="2" fill="#FFFFFF" stroke="#D5CDC0" strokeWidth="1" />
              <path d="M32 36H94M32 48H78M32 60H86" stroke="#2F4F46" strokeOpacity="0.3" strokeWidth="1.5" />
              {/* Server / workflow modules */}
              {[0, 1, 2].map((i) => (
                <g key={i} transform={`translate(${132 + i * 32}, 26)`}>
                  <rect
                    width="22"
                    height="56"
                    rx="3"
                    fill={activeIdx === i || (activeIdx === 3 && i === 2) ? "#2F4F46" : "#DDD6C8"}
                    stroke="#B8AF9F"
                    strokeWidth="1"
                  />
                  <line x1="5" y1="12" x2="17" y2="12" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.5" />
                  <line x1="5" y1="20" x2="17" y2="20" stroke="#9A5B3A" strokeWidth="1.5" />
                  <circle cx="11" cy="44" r="2.2" fill="#9A5B3A" />
                </g>
              ))}
              {/* Subtle copper routing trace */}
              <path
                d="M108 46H132M154 54H164M186 54H196"
                stroke="#9A5B3A"
                strokeWidth="1.4"
                strokeOpacity="0.7"
              />
            </svg>
          </div>

          {/* Left Plaster Wall with Wireframe Chart */}
          <div className={styles.wallLeft}>
            <svg viewBox="0 0 112 240" className="h-full w-full" fill="none">
              <rect x="20" y="34" width="66" height="92" rx="2" fill="#FFFFFF" stroke="#D5CDC0" strokeWidth="1" />
              <path d="M32 58H72M32 74H66M32 90H70" stroke="#9A5B3A" strokeOpacity="0.45" strokeWidth="1.5" />
              <circle cx="53" cy="112" r="8" stroke="#2F4F46" strokeOpacity="0.4" strokeWidth="1" />
            </svg>
          </div>

          {/* Oak Drafting Desk */}
          <div className={styles.deskTop}>
            <div className={styles.deskLeg} style={{ left: 6, bottom: 0 }} />
            <div className={styles.deskLeg} style={{ right: 6, bottom: 0 }} />
            <div className={styles.laptopBase} />
            <div className={styles.laptopScreen} />
            <div className={styles.deskBook} />
            <div className={styles.deskMug} />
          </div>
        </div>
      </div>

      {/* Bottom Caption & Floating Spec Card */}
      <div className={styles.bottomRow}>
        <figcaption className={styles.caption}>
          Fig. 02 — Studio engineering environment &amp; architecture review
        </figcaption>

        <div
          id="studio-ops-spec"
          role="tabpanel"
          className={styles.specCard}
        >
          <div>
            <p className={styles.specLabel}>01 // Foundation</p>
            <p className={styles.specVal}>Built in India, Serving Globally</p>
          </div>
          <div className="border-t border-[#EAE5DA] pt-2">
            <p className={styles.specLabel}>02 // Method</p>
            <p className={styles.specVal} style={{ color: current.accentColor }}>
              {current.method}
            </p>
          </div>
          <div className="border-t border-[#EAE5DA] pt-2">
            <p className={styles.specLabel}>03 // Transfer</p>
            <p className={styles.specVal}>100% Repository Handover</p>
          </div>
        </div>
      </div>
    </figure>
  );
}
