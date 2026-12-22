"use client";

import React from "react";

const TECH_CATEGORIES = [
  {
    title: "Frontend & Mobile",
    technologies: ["React", "Next.js", "TypeScript", "Tailwind CSS", "React Native", "Flutter"],
  },
  {
    title: "Backend & APIs",
    technologies: ["Node.js", "Python", "GraphQL", "REST", "Express", "FastAPI"],
  },
  {
    title: "Database & Cloud",
    technologies: ["PostgreSQL", "MongoDB", "Redis", "AWS", "Google Cloud", "Firebase"],
  },
  {
    title: "AI & IoT",
    technologies: ["OpenAI", "PyTorch", "LangChain", "Arduino", "Raspberry Pi", "MQTT"],
  },
];

export default function TechnologyCapabilities() {

  return (
    <section className="py-14 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div>
          <div className="mb-16">
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#161817] mb-4">
              Technology Capabilities
            </h2>
            <p className="text-studio-muted text-lg max-w-2xl">
              We select the right tools for the job. Our engineers are proficient in modern, enterprise-grade technologies that ensure performance, security, and scale.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {TECH_CATEGORIES.map((category) => (
              <div key={category.title} className="reveal-on-scroll flex flex-col">
                <h3 className="text-sm font-semibold uppercase tracking-widest text-studio-accent mb-6 border-b border-studio-line pb-4">
                  {category.title}
                </h3>
                <ul className="flex flex-col gap-3">
                  {category.technologies.map((tech) => (
                    <li key={tech} className="text-[#d4d4d4] font-medium text-base">
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
