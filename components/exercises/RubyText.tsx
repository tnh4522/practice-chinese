import React from "react";
import { cn } from "@/lib/utils";
import type { RubySegment } from "@/types";

interface RubyTextProps {
  segments: RubySegment[];
  showPinyin?: boolean;
  className?: string;
  hanziClassName?: string;
  pinyinClassName?: string;
}

const PUNCTUATION_REGEX = /^[，,。.！？!?、；;：:"“”'‘’（）()「」『』\s]+$/;

export function RubyText({
  segments,
  showPinyin = true,
  className,
  hanziClassName,
  pinyinClassName,
}: RubyTextProps) {
  return (
    <span className={cn("hanzi leading-[2.1]", className)}>
      {segments.map((seg, idx) => {
        const isPunctuation = !seg.pinyin || PUNCTUATION_REGEX.test(seg.text);
        if (!showPinyin || isPunctuation) {
          return (
            <span key={idx} className={hanziClassName}>
              {seg.text}
            </span>
          );
        }

        return (
          <ruby key={idx} className={cn("mx-[1px]", hanziClassName)}>
            {seg.text}
            <rp>(</rp>
            <rt
              className={cn(
                "font-sans text-[11px] font-normal leading-tight tracking-normal text-[var(--color-muted)] select-none",
                pinyinClassName
              )}
            >
              {seg.pinyin}
            </rt>
            <rp>)</rp>
          </ruby>
        );
      })}
    </span>
  );
}
