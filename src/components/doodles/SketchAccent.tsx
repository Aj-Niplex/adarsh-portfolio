import type { CSSProperties } from "react";

interface SketchProps {
  className?: string;
  style?: CSSProperties;
  width?: number;
  height?: number;
}

/** Hand-drawn wavy underline accent in currentColor for hero highlights. */
export function SketchUnderline({ className, style }: SketchProps) {
  return (
    <svg
      viewBox="0 0 180 16"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={className}
      style={style}
    >
      <path
        d="M3 10.5C28 3.5 52 12 81 8.5C110 5 142 11.5 177 8.5"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Minimal four-point hand-drawn sparkle mark. */
export function SketchSparkle({ className, style, width = 18, height = 18 }: SketchProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
      style={style}
    >
      <path
        d="M12 2.5C12.4 7.8 14.2 10.6 21 12C14.2 13.4 12.4 16.2 12 21.5C11.6 16.2 9.8 13.4 3 12C9.8 10.6 11.6 7.8 12 2.5Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Casual hand-drawn curved arrow pointer for callouts and cards. */
export function SketchArrow({ className, style, width = 44, height = 20 }: SketchProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 48 22"
      fill="none"
      aria-hidden="true"
      className={className}
      style={style}
    >
      <path
        d="M3 15.5C14 8.5 28 7 43 11"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M35.5 5.5L43.8 11.2L34.5 16"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Subtle hand-drawn horizontal rule divider. */
export function SketchDivider({ className, style }: SketchProps) {
  return (
    <svg
      viewBox="0 0 360 12"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={className}
      style={{ display: "block", width: "100%", height: 12, ...style }}
    >
      <path
        d="M2 6.5C45 3.8 92 8.2 146 5.8C200 3.4 258 8.4 316 5.5C333 4.7 347 5.9 358 6.4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.55"
      />
    </svg>
  );
}
