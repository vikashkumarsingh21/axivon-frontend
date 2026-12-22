"use client";

import React, { useState } from "react";
import Image, { type ImageProps } from "next/image";

const DEFAULT_FALLBACK_SRC = "/assets/images/placeholder.jpg";

export interface SafeEditorialImageProps extends Omit<ImageProps, "onError"> {
  fallbackSrc?: string;
}

/**
 * Next/Image wrapper that enforces object-cover framing and falls back cleanly
 * to a bundled local asset instead of exposing a broken icon or soft-404.
 */
export function SafeEditorialImage({
  src,
  alt,
  fallbackSrc = DEFAULT_FALLBACK_SRC,
  className = "h-full w-full object-cover object-center",
  ...rest
}: SafeEditorialImageProps) {
  const [imgSrc, setImgSrc] = useState(src);
  const [exhausted, setExhausted] = useState(false);

  if (exhausted) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex h-full w-full items-center justify-center bg-[#EFECE6] p-6 text-center text-xs font-mono uppercase tracking-[0.12em] text-[#525754]"
      >
        <span>{alt}</span>
      </div>
    );
  }

  return (
    <Image
      {...rest}
      src={imgSrc}
      alt={alt}
      className={className}
      onError={() => {
        if (imgSrc !== fallbackSrc) {
          setImgSrc(fallbackSrc);
        } else {
          setExhausted(true);
        }
      }}
    />
  );
}
