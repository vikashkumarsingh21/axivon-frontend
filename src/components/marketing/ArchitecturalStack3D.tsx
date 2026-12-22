"use client";

import React, { useState } from "react";
import styles from "./ArchitecturalStack3D.module.css";

export type LayerKey = "web" | "erp" | "mobile" | "ai";

interface LayerSpec {
  id: LayerKey;
  tabLabel: string;
  slabLabel: string;
  stack: string;
  delivery: string;
  ownership: string;
  summary: string;
}

const LAYERS: LayerSpec[] = [
  {
    id: "web",
    tabLabel: "Web",
    slabLabel: "01 // WEB PLATFORM",
    stack: "Next.js, Prisma, PostgreSQL",
    delivery: "3–5 Weeks Scoped",
    ownership: "100% IP & Repo Transfer",
    summary: "Fast SSR sites, storefronts & SaaS interfaces.",
  },
  {
    id: "erp",
    tabLabel: "ERP",
    slabLabel: "02 // ERP SYSTEM",
    stack: "Node.js, TypeScript, REST APIs",
    delivery: "6–12 Weeks Scoped",
    ownership: "100% IP & Repo Transfer",
    summary: "Role-based portals, billing & operations workflows.",
  },
  {
    id: "mobile",
    tabLabel: "Mobile",
    slabLabel: "03 // MOBILE APPS",
    stack: "React Native, Flutter, Expo",
    delivery: "6–10 Weeks Scoped",
    ownership: "100% IP & Repo Transfer",
    summary: "Offline-ready iOS & Android store releases.",
  },
  {
    id: "ai",
    tabLabel: "AI",
    slabLabel: "04 // AI ENGINE",
    stack: "Python, FastAPI, LLM APIs",
    delivery: "4–8 Weeks Scoped",
    ownership: "100% IP & Repo Transfer",
    summary: "RAG search, routing & practical automation.",
  },
];

// Base isometric stack Z heights (px) top → bottom
const BASE_Z: Record<LayerKey, number> = {
  web: 86,
  erp: 32,
  mobile: -22,
  ai: -76,
};

export default function ArchitecturalStack3D() {
  const [active, setActive] = useState<LayerKey>("web");
  const activeIdx = LAYERS.findIndex((l) => l.id === active);
  const current = LAYERS[activeIdx] ?? LAYERS[0];

  const getSlabTransform = (layerId: LayerKey, idx: number) => {
    const base = BASE_Z[layerId];
    // Separate layers smoothly when inspecting a lower layer
    if (layerId === active) {
      return `translateZ(${base + 14}px)`;
    }
    if (idx < activeIdx) {
      return `translateZ(${base + 24}px)`;
    }
    return `translateZ(${base - 10}px)`;
  };

  const getSlabOpacity = (layerId: LayerKey) => (layerId === active ? 1 : 0.78);

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      setActive(LAYERS[(idx + 1) % LAYERS.length].id);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      setActive(LAYERS[(idx - 1 + LAYERS.length) % LAYERS.length].id);
    }
  };

  return (
    <div
      className={styles.wrapper}
      aria-label="Interactive modular software architecture stack"
    >
      {/* Left Interactive Layer Tabs */}
      <div
        role="tablist"
        aria-orientation="vertical"
        aria-label="Architecture layers"
        className={styles.tabRail}
      >
        {LAYERS.map((layer, idx) => {
          const isActive = layer.id === active;
          return (
            <div key={layer.id} className={styles.tabItem}>
              <button
                type="button"
                role="tab"
                id={`stack-tab-${layer.id}`}
                aria-selected={isActive}
                aria-controls="stack-spec-panel"
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActive(layer.id)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className={`${styles.tabBtn} ${isActive ? styles.tabBtnActive : ""}`}
              >
                {layer.tabLabel}
              </button>
              <span
                aria-hidden="true"
                className={`${styles.tabConnector} ${isActive ? styles.tabConnectorActive : ""}`}
              />
            </div>
          );
        })}
      </div>

      {/* Center 3D Isometric Modular Architectural Stack */}
      <div className={styles.stage} aria-hidden="true">
        <div className={styles.scene}>
          {/* Blueprint Grid Floor */}
          <div className={styles.blueprintBase}>
            <span className={styles.blueprintCaption}>
              AXV-2027 // MODULAR ARCHITECTURE
            </span>
          </div>

          {/* 04 // AI ENGINE (Bottom, Forest-Slate) */}
          <div
            onClick={() => setActive("ai")}
            className={`${styles.slab} ${styles.slabAi}`}
            style={{
              transform: getSlabTransform("ai", 3),
              opacity: getSlabOpacity("ai"),
              zIndex: 1,
            }}
          >
            <div className={styles.slabShadow} />
            <div className={styles.slabFace}>
              <svg viewBox="0 0 230 230" className="h-full w-full" fill="none">
                <path
                  d="M40 115H190M115 40V190M60 60L170 170M170 60L60 170"
                  stroke="#9A5B3A"
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                />
                <circle cx="115" cy="115" r="30" stroke="#9A5B3A" strokeWidth="1.5" fill="#223B34" />
                <circle cx="115" cy="115" r="14" stroke="#E4DDD0" strokeOpacity="0.7" strokeWidth="1.2" fill="#9A5B3A" fillOpacity="0.35" />
                {[54, 176].map((x) =>
                  [54, 176].map((y) => (
                    <rect
                      key={`${x}-${y}`}
                      x={x - 14}
                      y={y - 14}
                      width="28"
                      height="28"
                      rx="4"
                      fill="#1E352E"
                      stroke="#6E8F84"
                      strokeWidth="1"
                    />
                  ))
                )}
              </svg>
            </div>
            <div className={styles.slabFront} />
            <div className={styles.slabRight} />
          </div>

          {/* 03 // MOBILE APPS (Charcoal-Umber) */}
          <div
            onClick={() => setActive("mobile")}
            className={`${styles.slab} ${styles.slabMobile}`}
            style={{
              transform: getSlabTransform("mobile", 2),
              opacity: getSlabOpacity("mobile"),
              zIndex: 2,
            }}
          >
            <div className={styles.slabShadow} />
            <div className={styles.slabFace}>
              <svg viewBox="0 0 230 230" className="h-full w-full" fill="none">
                <path
                  d="M36 90H86V140H145M95 52V78M145 170H194"
                  stroke="#D5CBBF"
                  strokeOpacity="0.35"
                  strokeWidth="1.2"
                />
                {/* Matte smartphone chassis with copper rim */}
                <rect x="68" y="88" width="96" height="58" rx="10" fill="#2B2825" stroke="#9A5B3A" strokeWidth="2" />
                <rect x="78" y="96" width="76" height="42" rx="4" fill="#3D3934" />
                <rect x="86" y="104" width="28" height="24" rx="2" fill="#2F4F46" />
                <rect x="120" y="104" width="26" height="8" rx="2" fill="#CFC5B5" fillOpacity="0.55" />
                <rect x="120" y="116" width="20" height="8" rx="2" fill="#9A5B3A" fillOpacity="0.65" />
              </svg>
            </div>
            <div className={styles.slabFront} />
            <div className={styles.slabRight} />
          </div>

          {/* 02 // ERP SYSTEM (Warm Sand/Linen) */}
          <div
            onClick={() => setActive("erp")}
            className={`${styles.slab} ${styles.slabErp}`}
            style={{
              transform: getSlabTransform("erp", 1),
              opacity: getSlabOpacity("erp"),
              zIndex: 3,
            }}
          >
            <div className={styles.slabShadow} />
            <div className={styles.slabFace}>
              <svg viewBox="0 0 230 230" className="h-full w-full" fill="none">
                <path
                  d="M42 115H188M115 42V188"
                  stroke="#9A5B3A"
                  strokeOpacity="0.35"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
              </svg>
              {/* Raised modular workflow blocks */}
              <div className={styles.uiTile} style={{ left: 26, top: 28, width: 52, height: 42, background: "#9A5B3A" }} />
              <div className={styles.uiTile} style={{ left: 92, top: 28, width: 46, height: 42, background: "#CFC4B3" }} />
              <div className={styles.uiTile} style={{ left: 152, top: 28, width: 50, height: 42, background: "#2F4F46" }} />
              <div className={styles.uiTile} style={{ left: 26, top: 90, width: 108, height: 46, background: "#F5F2EA" }} />
              <div className={styles.uiTile} style={{ left: 148, top: 90, width: 54, height: 46, background: "#9A5B3A", opacity: 0.72 }} />
              <div className={styles.uiTile} style={{ left: 26, top: 152, width: 62, height: 48, background: "#D8CEBF" }} />
              <div className={styles.uiTile} style={{ left: 102, top: 152, width: 100, height: 48, background: "#EFE9DF" }} />
            </div>
            <div className={styles.slabFront} />
            <div className={styles.slabRight} />
          </div>

          {/* 01 // WEB PLATFORM (Top, Warm Ivory) */}
          <div
            onClick={() => setActive("web")}
            className={`${styles.slab} ${styles.slabWeb}`}
            style={{
              transform: getSlabTransform("web", 0),
              opacity: getSlabOpacity("web"),
              zIndex: 4,
            }}
          >
            <div className={styles.slabShadow} />
            <div className={styles.slabFace}>
              {/* Browser frame header */}
              <div
                style={{
                  position: "absolute",
                  top: 20,
                  left: 22,
                  right: 22,
                  height: 36,
                  borderRadius: 6,
                  background: "#2F4F46",
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  paddingLeft: 10,
                }}
              >
                <span style={{ width: 6, height: 6, borderRadius: 99, background: "#9A5B3A" }} />
                <span style={{ width: 6, height: 6, borderRadius: 99, background: "#DFDAD0" }} />
                <span style={{ width: 6, height: 6, borderRadius: 99, background: "#6E8F84" }} />
                <span style={{ marginLeft: 8, width: 72, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.28)" }} />
              </div>

              {/* Clean editorial UI wireframe cards */}
              <div className={styles.uiTile} style={{ left: 22, top: 70, width: 92, height: 62, background: "#FFFFFF" }} />
              <div className={styles.uiTile} style={{ left: 126, top: 70, width: 82, height: 62, background: "#EFECE4" }} />
              {/* Mini copper bar chart */}
              <div style={{ position: "absolute", left: 138, top: 96, display: "flex", alignItems: "flex-end", gap: 6, height: 26 }}>
                <span style={{ width: 7, height: 11, background: "#C5BEB1", borderRadius: 2 }} />
                <span style={{ width: 7, height: 19, background: "#9A5B3A", borderRadius: 2 }} />
                <span style={{ width: 7, height: 14, background: "#2F4F46", borderRadius: 2 }} />
                <span style={{ width: 7, height: 25, background: "#9A5B3A", borderRadius: 2 }} />
              </div>
              <div className={styles.uiTile} style={{ left: 22, top: 146, width: 186, height: 56, background: "#FFFFFF" }} />
              <div style={{ position: "absolute", left: 34, top: 162, width: 80, height: 6, borderRadius: 3, background: "#181715", opacity: 0.75 }} />
              <div style={{ position: "absolute", left: 34, top: 176, width: 130, height: 5, borderRadius: 3, background: "#A6A096" }} />
            </div>
            <div className={styles.slabFront} />
            <div className={styles.slabRight} />
          </div>
        </div>
      </div>

      {/* Right Floating Spec Cards */}
      <div
        id="stack-spec-panel"
        role="tabpanel"
        aria-labelledby={`stack-tab-${active}`}
        className={styles.specRail}
      >
        <div className={`${styles.specCard} ${styles.specCardActive}`}>
          <p className={styles.specEyebrow}>01 // Stack</p>
          <p className={styles.specValue}>{current.stack}</p>
          <p className={styles.specNote}>{current.slabLabel}</p>
        </div>

        <div className={styles.specCard}>
          <p className={styles.specEyebrow}>02 // Delivery</p>
          <p className={styles.specValue}>{current.delivery}</p>
          <p className={styles.specNote}>{current.summary}</p>
        </div>

        <div className={styles.specCard}>
          <p className={styles.specEyebrow}>03 // Ownership</p>
          <p className={styles.specValue}>{current.ownership}</p>
          <p className={styles.specNote}>Clean documented handover</p>
        </div>
      </div>
    </div>
  );
}
