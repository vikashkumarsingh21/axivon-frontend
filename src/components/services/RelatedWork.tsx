"use client";

import React from "react";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { portfolioProjects } from "@/data/portfolio";

export default function RelatedWork() {

  // Select 3 relevant projects from actual portfolio data
  const relatedProjects = portfolioProjects.slice(0, 3);

  return (
    <section className="py-14 sm:py-20 lg:py-24 border-t border-studio-line">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-16">
            <div className="max-w-2xl">
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#161817] mb-4">
                Selected Work
              </h2>
              <p className="text-studio-muted text-lg">
                See how we've applied our engineering capabilities to solve real business challenges.
              </p>
            </div>
            <div className="shrink-0">
              <Link
                href="/portfolio"
                className="inline-flex items-center gap-2 text-sm font-semibold text-white transition-colors hover:text-studio-accent"
              >
                View Full Portfolio
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {relatedProjects.map((project, index) => {

              return (
                <div key={project.slug} className="reveal-on-scroll group flex flex-col">
                  <Link href={`/portfolio/${project.slug}`} className="block overflow-hidden rounded-2xl border border-studio-line bg-studio-panel aspect-[4/3] relative mb-6">
                    {project.heroImage ? (
                      <Image
                        src={project.heroImage}
                        alt={project.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-[#1a1a1a] text-[#333] font-mono text-sm">
                        [Media Placeholder]
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-500" />
                  </Link>
                  <div className="flex flex-col flex-grow">
                    <div className="mb-2 flex items-center gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-studio-accent">{project.category}</span>
                    </div>
                    <h3 className="text-xl font-semibold text-[#161817] mb-3">
                      <Link href={`/portfolio/${project.slug}`} className="hover:text-studio-accent transition-colors">
                        {project.title}
                      </Link>
                    </h3>
                    <p className="text-sm text-studio-muted line-clamp-2 leading-relaxed">
                      {project.seoDescription}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
