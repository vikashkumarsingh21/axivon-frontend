"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

function CodeBlock({ code, language }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-6 rounded-2xl bg-[#0B0C0F] border border-white/[0.08] overflow-hidden text-xs">
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/[0.06] bg-white/[0.01]">
        <span className="font-mono text-[11px] text-neutral-400">
          {language || "code"}
        </span>
        <button
          onClick={handleCopy}
          className="inline-flex items-center gap-1 text-[11px] text-neutral-400 hover:text-white transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto font-mono text-neutral-200 leading-relaxed scrollbar-none">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export default function ArticleMarkdownRenderer({ content }: { content: string }) {
  if (!content) return null;

  const lines = content.split("\n");
  const nodes: React.ReactNode[] = [];
  let inCode = false;
  let codeLang = "";
  let codeBuffer: string[] = [];

  lines.forEach((line, i) => {
    // Code block delimiters
    if (line.startsWith("```")) {
      if (inCode) {
        nodes.push(
          <CodeBlock
            key={`code-${i}`}
            code={codeBuffer.join("\n")}
            language={codeLang}
          />
        );
        codeBuffer = [];
        inCode = false;
        codeLang = "";
      } else {
        inCode = true;
        codeLang = line.replace("```", "").trim();
      }
      return;
    }

    if (inCode) {
      codeBuffer.push(line);
      return;
    }

    // Headings
    if (line.startsWith("# ")) {
      nodes.push(
        <h1
          key={i}
          className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F4F5] mt-10 mb-4 pt-4 border-t border-white/[0.07]"
        >
          {line.replace("# ", "")}
        </h1>
      );
    } else if (line.startsWith("## ")) {
      nodes.push(
        <h2
          key={i}
          className="text-xl sm:text-2xl font-bold tracking-tight text-[#F4F4F5] mt-8 mb-3.5 pt-3 border-t border-white/[0.06]"
        >
          {line.replace("## ", "")}
        </h2>
      );
    } else if (line.startsWith("### ")) {
      nodes.push(
        <h3
          key={i}
          className="text-lg font-semibold tracking-tight text-[#E4E4E7] mt-6 mb-2"
        >
          {line.replace("### ", "")}
        </h3>
      );
    } else if (line.startsWith("> ")) {
      nodes.push(
        <blockquote
          key={i}
          className="my-5 pl-4 py-1 border-l-2 border-white/20 text-neutral-400 italic text-sm leading-relaxed"
        >
          {line.replace("> ", "")}
        </blockquote>
      );
    } else if (line.startsWith("- ") || line.startsWith("* ")) {
      nodes.push(
        <li key={i} className="ml-5 list-disc text-sm text-neutral-300 my-1 leading-relaxed">
          {line.replace(/^[-*]\s+/, "")}
        </li>
      );
    } else if (line.trim() === "") {
      nodes.push(<div key={i} className="h-3" />);
    } else {
      nodes.push(
        <p key={i} className="text-sm sm:text-base text-neutral-300 leading-relaxed my-2">
          {line}
        </p>
      );
    }
  });

  return (
    <div className="article-body prose-neutral max-w-none text-neutral-300 space-y-1">
      {nodes}
    </div>
  );
}
