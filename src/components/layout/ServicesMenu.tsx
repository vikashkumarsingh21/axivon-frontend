"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BrainCircuit, ChevronDown, Cloud, Code2, Layers, Smartphone, Workflow } from "lucide-react";

const services = [
  { title: "Website Development", slug: "web-development", description: "Fast websites and custom web platforms.", icon: Code2 },
  { title: "Mobile App Development", slug: "mobile-app-development", description: "Native and cross-platform apps for iOS and Android.", icon: Smartphone },
  { title: "AI & Machine Learning", slug: "ai-solutions", description: "Search, prediction and intelligent assistants.", icon: BrainCircuit },
  { title: "Custom Software", slug: "custom-software-development", description: "Business tools built around your team.", icon: Layers },
  { title: "Business Automation", slug: "automation", description: "Connect your systems and automate routine work.", icon: Workflow },
  { title: "Cloud & IoT", slug: "cloud-solutions", description: "Cloud infrastructure and connected devices.", icon: Cloud },
];

export default function ServicesMenu({ mobile = false, onNavigate }: { mobile?: boolean; onNavigate?: () => void }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const root = useRef<HTMLLIElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const pointerOpened = useRef(false);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopImmediatePropagation();
      if (root.current?.contains(document.activeElement)) trigger.current?.focus();
      setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape, true);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape, true);
    };
  }, [open]);

  function navigate() {
    setOpen(false);
    onNavigate?.();
  }

  return <li ref={root} className={mobile ? "services-nav services-nav--mobile" : "services-nav"}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
    onPointerEnter={event => {
      if (!mobile && event.pointerType === "mouse") { pointerOpened.current = true; setOpen(true); }
    }}
    onPointerLeave={event => {
      pointerOpened.current = false;
      if (!mobile && event.pointerType === "mouse" && !root.current?.contains(document.activeElement)) setOpen(false);
    }}>
    <button type="button" ref={trigger} aria-expanded={open} aria-controls={panelId}
      onFocus={event => { if (!mobile && event.target.matches(":focus-visible")) setOpen(true); }}
      onClick={() => { if (pointerOpened.current) setOpen(true); else setOpen(!open); pointerOpened.current = false; }}>
      Services <ChevronDown size={14} aria-hidden="true" />
    </button>
    <div id={panelId} className="services-nav__bridge" hidden={!open}>
      <div className="services-nav__panel">
        <div className="services-nav__links">
          {services.map(({ title, slug, description, icon: Icon }) =>
            <Link href={`/services/${slug}`} key={slug} prefetch={false} onClick={navigate}>
              <Icon size={20} aria-hidden="true" /><span><strong>{title}</strong><small>{description}</small></span>
            </Link>)}
        </div>
        <div className="services-nav__footer">
          <Link href="/services" prefetch={false} onClick={navigate}>All services <ArrowUpRight size={14} /></Link>
          <Link href="/services/robotics-iot" prefetch={false} onClick={navigate}>Explore IoT <ArrowUpRight size={14} /></Link>
        </div>
      </div>
    </div>
  </li>;
}
