"use client";

import React from "react";

export type BilingualTextAs = "span" | "div" | "p" | "h1" | "h2" | "h3" | "h4" | "label";

export interface BilingualTextProps {
  en: string;
  ar: string;
  as?: BilingualTextAs;
  className?: string;
  id?: string;
}

/**
 * Renders English on top, Arabic below (stacked vertically). Compact: leading-tight, Arabic smaller and muted.
 * Use for form labels, headings, buttons. Arabic has dir="rtl".
 */
export function BilingualText({
  en,
  ar,
  as: Tag = "span",
  className = "",
  id,
}: BilingualTextProps) {
  return (
    <Tag id={id} className={`inline-flex flex-col leading-tight ${className}`.trim()}>
      <span className="text-inherit leading-tight">{en}</span>
      <span
        dir="rtl"
        lang="ar"
        className="text-[0.75rem] text-muted-foreground leading-tight"
      >
        {ar}
      </span>
    </Tag>
  );
}

export default BilingualText;
