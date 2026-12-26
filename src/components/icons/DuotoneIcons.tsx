/**
 * Slim Streamline Ultimate Duotone icon distribution for budny.
 * Source of truth: _Governance/Wiki/Design/Icons/ (CC BY 4.0 © Streamline https://streamlinehq.com)
 * Styled via --duotone-stroke, --duotone-fill, --duotone-fill-soft, --duotone-highlight.
 */
"use client";

import type { CSSProperties } from "react";
import type { StrategyMode } from "@/lib/types";

export interface DuotoneIconProps {
  size?: number;
  className?: string;
  style?: CSSProperties;
}

export function IconSparkCard({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill, #B9DFD5)" d="M21.087 4.348H2.913A1.92 1.92 0 0 0 1 6.26v11.478a1.92 1.92 0 0 0 1.913 1.913h18.174A1.913 1.913 0 0 0 23 17.74V6.261a1.913 1.913 0 0 0-1.913-1.913"/><path fill="var(--duotone-highlight, #FFFFFF)" d="M2.913 4.348A1.92 1.92 0 0 0 1 6.26v11.478a1.92 1.92 0 0 0 1.572 1.879l15.272-15.27z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M23 6.26v1.914H1V6.26a1.92 1.92 0 0 1 1.913-1.913h18.174A1.913 1.913 0 0 1 23 6.26m0 1.914v9.565a1.913 1.913 0 0 1-1.913 1.913H2.913A1.92 1.92 0 0 1 1 17.74V8.174zM20.138 12h-2.87m-5.738 0H3.877m2.87 2.87h-2.87"/></g>
    </svg>
  );
}

export function IconWallet({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill-soft, #E2F2EE)" stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M17.26 8.938v11.478a2.18 2.18 0 0 1-2.793 2.21L3.793 20.11A3.81 3.81 0 0 1 1 16.59V4.156c0-.726.277-1.424.775-1.951v-.01L14.477 5.37a3.88 3.88 0 0 1 2.783 3.568"/><path fill="var(--duotone-fill, #B9DFD5)" stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M23 4.156v10.52a2.88 2.88 0 0 1-2.869 2.87h-2.87V8.938a3.88 3.88 0 0 0-2.783-3.568L1.776 2.195a2.85 2.85 0 0 1 2.095-.909h16.26a2.87 2.87 0 0 1 2.87 2.87"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M9.608 4.156h9.565"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M12.956 15.633a1.913 1.913 0 1 0 0-3.826a1.913 1.913 0 0 0 0 3.826"/><path fill="var(--duotone-highlight, #FFFFFF)" d="M12.956 13.348a1.91 1.91 0 0 1 1.75 1.141a1.912 1.912 0 1 0-3.5 0a1.91 1.91 0 0 1 1.75-1.14"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M12.956 15.633a1.913 1.913 0 1 0 0-3.826a1.913 1.913 0 0 0 0 3.826m4.304-6.695h1.914"/></g>
    </svg>
  );
}

export function IconSliders({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill, #B9DFD5)" d="M1.459 16.125V2.375a.917.917 0 0 1 .916-.917h19.25a.916.916 0 0 1 .917.917v13.75z"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M19.334 1.458H2.375a.917.917 0 0 0-.916.917v13.75h3.208z"/><path fill="var(--duotone-highlight, #FFFFFF)" d="M1.459 16.125h21.083v1.833a.916.916 0 0 1-.917.917H2.375a.917.917 0 0 1-.916-.917z"/><path fill="var(--duotone-fill-soft, #E2F2EE)" stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M14.624 22.542a6.86 6.86 0 0 1-1.249-3.667h-2.75a6.86 6.86 0 0 1-1.249 3.667z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M7.875 22.543h8.25M1.459 16.126h21.083M21.625 1.46H2.375a.917.917 0 0 0-.916.916v15.583a.917.917 0 0 0 .916.917h19.25a.917.917 0 0 0 .917-.917V2.376a.916.916 0 0 0-.917-.917"/><path fill="gray" stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M8.334 8.334a1.375 1.375 0 1 0 0-2.75a1.375 1.375 0 0 0 0 2.75m7.333 4.584a1.375 1.375 0 1 0 0-2.751a1.375 1.375 0 0 0 0 2.75"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M5.125 6.96h1.833m2.751 0h9.166m-4.583 4.583H5.125m11.917 0h1.833"/></g>
    </svg>
  );
}

export function IconBookNote({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-highlight, #FFFFFF)" d="M12 6.038c0-1.82 4.556-3.313 9.968-3.484a1 1 0 0 1 1.032 1v14.5a1 1 0 0 1-.97 1c-5.439.163-10.03 1.66-10.03 3.484c0-1.826-4.591-3.324-10.03-3.486a1 1 0 0 1-.97-1V3.557a1 1 0 0 1 1.032-1C7.443 2.727 12 4.222 12 6.037"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M12 6.166v16.372M9.5 8.166A23.4 23.4 0 0 0 3 6.926m6.5 5.5a23.4 23.4 0 0 0-6.5-1.24m6.5 5.48a23.4 23.4 0 0 0-6.5-1.24m11.5-3a23.4 23.4 0 0 1 6.5-1.24m-6.5 5.48a23.4 23.4 0 0 1 6.5-1.24"/><path fill="var(--duotone-fill, #B9DFD5)" d="M16 2.389a.5.5 0 0 1 .376-.485a23 23 0 0 1 3.065-.566a.5.5 0 0 1 .559.5v7.328l-2-2l-2 2z"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M16 3.988a.5.5 0 0 1 .376-.485a23 23 0 0 1 3.065-.565a.5.5 0 0 1 .559.5v-1.6a.5.5 0 0 0-.558-.5a23 23 0 0 0-3.065.563a.5.5 0 0 0-.377.488z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M16 2.389a.5.5 0 0 1 .376-.485a23 23 0 0 1 3.065-.566a.5.5 0 0 1 .559.5v7.328l-2-2l-2 2z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M20 2.802c.638-.06 1.3-.1 1.967-.123a1 1 0 0 1 1.032 1v14.5a1 1 0 0 1-.97 1C16.591 19.338 12 20.838 12 22.666c0-1.828-4.591-3.328-10.03-3.486a1 1 0 0 1-.97-1V3.682a1 1 0 0 1 1.032-1C7.443 2.852 12 4.347 12 6.166c0-.711.7-1.372 1.867-1.924"/></g>
    </svg>
  );
}

export function IconReorder({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill, #B9DFD5)" d="M12 21.167a9.167 9.167 0 1 0 0-18.334a9.167 9.167 0 0 0 0 18.334"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M19.792 9.477L12 1.686L4.21 9.477m15.582 5.042L12 22.311l-7.79-7.792"/></g>
    </svg>
  );
}

export function IconChevronDown({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M3.75 15.607V1.97A.97.97 0 0 1 4.72 1h14.56a.97.97 0 0 1 .97.97v13.637a.97.97 0 0 1-.328.726l-7.28 6.424a.97.97 0 0 1-1.285 0l-7.279-6.424a.97.97 0 0 1-.328-.726"/><path fill="var(--duotone-fill, #B9DFD5)" d="M3.902 16.095a1 1 0 0 0 .176.238l7.28 6.424a.97.97 0 0 0 1.285 0l7.279-6.424a.97.97 0 0 0 .328-.726V1.97a.97.97 0 0 0-.281-.68z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M3.75 15.607V1.97A.97.97 0 0 1 4.72 1h14.56a.97.97 0 0 1 .97.97v13.637a.97.97 0 0 1-.328.726l-7.28 6.424a.97.97 0 0 1-1.285 0l-7.279-6.424a.97.97 0 0 1-.328-.726"/></g>
    </svg>
  );
}

export function IconCardStack({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 14 14"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-highlight, #FFFFFF)" fillRule="evenodd" d="M6.096 2.538L.852 3.944a.475.475 0 0 0-.336.58l2.308 8.619a.475.475 0 0 0 .582.335l6.41-1.735l-.127-.317l-5.117-1.37a.475.475 0 0 1-.336-.582z" clipRule="evenodd"/><path fill="var(--duotone-fill, #B9DFD5)" d="M6.546.857a.475.475 0 0 1 .582-.336l6.02 1.613a.475.475 0 0 1 .336.581l-2.31 8.618a.475.475 0 0 1-.582.335l-6.02-1.612a.475.475 0 0 1-.336-.582z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.05" strokeLinecap="round" strokeLinejoin="round" d="M6.546.857a.475.475 0 0 1 .582-.335l6.02 1.612a.475.475 0 0 1 .336.581l-2.31 8.618a.475.475 0 0 1-.582.335l-6.02-1.612a.475.475 0 0 1-.336-.581z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.05" strokeLinecap="round" strokeLinejoin="round" d="M6.108 2.535L.852 3.944a.475.475 0 0 0-.336.581l2.308 8.618a.475.475 0 0 0 .582.335l3.01-.806"/></g>
    </svg>
  );
}

export function IconSearch({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 14 14"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill, #B9DFD5)" d="M6 11.5a5.5 5.5 0 1 0 0-11a5.5 5.5 0 0 0 0 11"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.05" strokeLinecap="round" strokeLinejoin="round" d="M6 11.5a5.5 5.5 0 1 0 0-11a5.5 5.5 0 0 0 0 11m7.5 2L10 10"/></g>
    </svg>
  );
}

export function IconBell({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M17.959 18.875V14.75a5.96 5.96 0 0 0-3.667-5.5a2.292 2.292 0 1 0-4.583 0a5.96 5.96 0 0 0-3.667 5.5v4.125a1.833 1.833 0 0 1-1.833 1.833h15.583a1.833 1.833 0 0 1-1.833-1.833"/><path fill="var(--duotone-highlight, #FFFFFF)" d="M12 6.958A2.29 2.29 0 0 0 9.708 9.25a5.96 5.96 0 0 0-3.666 5.5v4.125a1.833 1.833 0 0 1-1.834 1.833H12z"/><path fill="var(--duotone-fill, #B9DFD5)" stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M13.833 20.708a1.834 1.834 0 0 1-3.667 0z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M4.209 9.25A5.04 5.04 0 0 1 9.25 4.208"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M1.459 9.25A7.79 7.79 0 0 1 9.25 1.458M19.792 9.25a5.04 5.04 0 0 0-5.042-5.042"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M22.542 9.25a7.79 7.79 0 0 0-7.792-7.792m3.209 17.417V14.75a5.96 5.96 0 0 0-3.667-5.5a2.292 2.292 0 1 0-4.583 0a5.96 5.96 0 0 0-3.667 5.5v4.125a1.833 1.833 0 0 1-1.833 1.833h15.583a1.833 1.833 0 0 1-1.833-1.833"/></g>
    </svg>
  );
}

export function IconClose({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill, #B9DFD5)" d="m7.45 12l-6.363 6.363a1.01 1.01 0 0 0 0 1.43l3.12 3.12a1.01 1.01 0 0 0 1.43 0L12 16.55l6.363 6.363a1.01 1.01 0 0 0 1.43 0l3.12-3.12a1.01 1.01 0 0 0 0-1.43L16.55 12l6.363-6.363a1.01 1.01 0 0 0 0-1.43l-3.12-3.12a1.01 1.01 0 0 0-1.43 0L12 7.45L5.637 1.088a1.01 1.01 0 0 0-1.43 0l-3.12 3.12a1.01 1.01 0 0 0 0 1.43z"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="m1.088 19.792l1.56 1.56L21.352 2.648l-1.56-1.56a1.01 1.01 0 0 0-1.43 0L12 7.45L5.637 1.087a1.01 1.01 0 0 0-1.43 0l-3.12 3.12a1.01 1.01 0 0 0 0 1.43L7.45 12l-6.362 6.363a1.01 1.01 0 0 0 0 1.43"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="m7.45 12l-6.363 6.363a1.01 1.01 0 0 0 0 1.43l3.12 3.12a1.01 1.01 0 0 0 1.43 0L12 16.55l6.363 6.363a1.01 1.01 0 0 0 1.43 0l3.12-3.12a1.01 1.01 0 0 0 0-1.43L16.55 12l6.363-6.363a1.01 1.01 0 0 0 0-1.43l-3.12-3.12a1.01 1.01 0 0 0-1.43 0L12 7.45L5.637 1.088a1.01 1.01 0 0 0-1.43 0l-3.12 3.12a1.01 1.01 0 0 0 0 1.43z"/></g>
    </svg>
  );
}

export function IconCheck({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill, #B9DFD5)" d="M1.987 13.704a1.084 1.084 0 0 0 0 1.534l5.203 5.204c.424.423 1.11.423 1.534 0l13.289-13.29a1.084 1.084 0 0 0 0-1.533l-2.06-2.06a1.084 1.084 0 0 0-1.533 0L7.957 14.022L5.58 11.644a1.085 1.085 0 0 0-1.534 0z"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M7.957 17.167L20.76 4.365l-.809-.809a1.085 1.085 0 0 0-1.534 0L7.957 14.022L5.58 11.644a1.084 1.084 0 0 0-1.534 0l-.809.809z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M1.987 13.704a1.084 1.084 0 0 0 0 1.534l5.203 5.204c.424.423 1.11.423 1.534 0l13.289-13.29a1.084 1.084 0 0 0 0-1.533l-2.06-2.06a1.084 1.084 0 0 0-1.533 0L7.957 14.022L5.58 11.644a1.085 1.085 0 0 0-1.534 0z"/></g>
    </svg>
  );
}

export function IconWarning({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 14 14"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill, #B9DFD5)" d="M7.89 1.05a1 1 0 0 0-1.78 0l-5.5 11a1 1 0 0 0 .89 1.45h11a1 1 0 0 0 .89-1.45z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.05" strokeLinecap="round" strokeLinejoin="round" d="M7.89 1.05a1 1 0 0 0-1.78 0l-5.5 11a1 1 0 0 0 .89 1.45h11a1 1 0 0 0 .89-1.45zM7 5v3.25"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.05" strokeLinecap="round" strokeLinejoin="round" d="M7 11a.25.25 0 1 1 0-.5m0 .5a.25.25 0 1 0 0-.5"/></g>
    </svg>
  );
}

export function IconClock({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill, #B9DFD5)" d="M12 22.543c5.821 0 10.54-4.72 10.54-10.542S17.822 1.459 12 1.459c-5.823 0-10.542 4.72-10.542 10.542s4.72 10.542 10.541 10.542"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M4.545 19.455A10.542 10.542 0 0 1 19.453 4.547z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M12 22.543c5.821 0 10.54-4.72 10.54-10.542S17.822 1.459 12 1.459c-5.823 0-10.542 4.72-10.542 10.542s4.72 10.542 10.541 10.542"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M12 6.96V12l5.5 5.043"/></g>
    </svg>
  );
}

export function IconStar({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 14 14"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill, #B9DFD5)" d="M.827 6.533L5.011 5.01L6.533.827a.497.497 0 0 1 .934 0L8.99 5.011l4.184 1.522a.497.497 0 0 1 0 .934L8.989 8.99l-1.522 4.184a.497.497 0 0 1-.934 0L5.01 8.989L.827 7.467a.497.497 0 0 1 0-.934"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.05" strokeLinecap="round" strokeLinejoin="round" d="M.827 6.533L5.011 5.01L6.533.827a.497.497 0 0 1 .934 0L8.99 5.011l4.184 1.522a.497.497 0 0 1 0 .934L8.989 8.99l-1.522 4.184a.497.497 0 0 1-.934 0L5.01 8.989L.827 7.467a.497.497 0 0 1 0-.934"/></g>
    </svg>
  );
}

export function IconRefresh({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill, #B9DFD5)" d="M13.126 19.183a6.869 6.869 0 1 0 0-13.738a6.869 6.869 0 0 0 0 13.738"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="m1.678 9.564l2.747 4.121l3.206-3.663"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M4.454 13.628a9.008 9.008 0 1 1 .773 2.34"/></g>
    </svg>
  );
}

export function IconArrowRight({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <path fill="none" stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M23 12H1m10.273 10.762l11.391-10.027a.98.98 0 0 0 0-1.468L11.273 1.237"/>
    </svg>
  );
}

export function IconUser({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M12 23c6.073 0 10.997-4.924 10.997-10.997c0-6.074-4.924-10.997-10.997-10.997S1.003 5.929 1.003 12.003S5.927 23 12 23"/><path fill="var(--duotone-fill, #B9DFD5)" d="M12 5.557a11 11 0 0 1 10.758 8.72a10.997 10.997 0 1 0-21.516 0A11 11 0 0 1 12 5.558"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M12 23c6.073 0 10.997-4.924 10.997-10.997c0-6.074-4.924-10.997-10.997-10.997S1.003 5.929 1.003 12.003S5.927 23 12 23"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M12 9.612a3.108 3.108 0 1 0 0-6.216a3.108 3.108 0 0 0 0 6.216"/><path fill="var(--duotone-highlight, #FFFFFF)" d="m13.956 20.61l.435-2.391h1.913v-2.87a4.303 4.303 0 0 0-8.607 0v2.87H9.61l.435 2.39"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M12 5.309a3.1 3.1 0 0 1 2.943 2.151c.105-.307.162-.63.165-.956a3.108 3.108 0 0 0-6.215 0c.003.325.06.649.165.956a3.1 3.1 0 0 1 2.943-2.151"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M12 9.612a3.108 3.108 0 1 0 0-6.216a3.108 3.108 0 0 0 0 6.216"/><path fill="var(--duotone-highlight, #FFFFFF)" d="M12 11.047a4.303 4.303 0 0 0-4.303 4.303v1.912a4.303 4.303 0 1 1 8.607 0V15.35A4.303 4.303 0 0 0 12 11.047"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="m13.956 20.61l.435-2.391h1.913v-2.87a4.303 4.303 0 0 0-8.607 0v2.87H9.61l.435 2.39"/></g>
    </svg>
  );
}

export function IconBirthday({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M17.26 11.044H6.74a.956.956 0 0 0-.957.956v.957a.957.957 0 0 0 .957.956h.478l.415 5.807a.956.956 0 0 0 .956.888h6.828a.957.957 0 0 0 .956-.888l.41-5.807h.478a.956.956 0 0 0 .956-.957V12a.956.956 0 0 0-.956-.957"/><path fill="var(--duotone-fill, #B9DFD5)" d="M13.435 11.044h-2.87v9.564h2.87z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M10.566 13.913H6.74a.956.956 0 0 1-.957-.957V12a.956.956 0 0 1 .957-.957h10.52a.957.957 0 0 1 .957.957v.957a.956.956 0 0 1-.956.956h-3.826"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M13.435 13.913h3.347l-.415 5.807a.956.956 0 0 1-.956.888H8.586a.956.956 0 0 1-.956-.888l-.412-5.807h3.347m0-2.869v9.564m2.87 0v-9.564M8.652 9.789c.574.577 3.348 1.254 3.348 1.254s-.678-2.773-1.255-3.347a1.48 1.48 0 1 0-2.093 2.093m6.696 0c-.574.577-3.348 1.255-3.348 1.255s.678-2.774 1.255-3.348a1.48 1.48 0 0 1 2.093 2.093M12 4.826V3.392m6.763 4.236l1.014-1.014m1.788 7.299H23M5.237 7.628L4.222 6.614m-1.787 7.299H1"/></g>
    </svg>
  );
}

export function IconWifiOffline({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill, #B9DFD5)" d="M7.432 14.287a.5.5 0 0 0 .731.1a5.96 5.96 0 0 1 2.357-1.2a6.85 6.85 0 0 1 2.962 0c1.046.265 2 .808 2.762 1.572L21.9 7.1a14 14 0 0 0-1.413-1.237a13.15 13.15 0 0 0-4.509-2.79A13.99 13.99 0 0 0 2.1 6.6z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M15.978 3.075A13.99 13.99 0 0 0 2.1 6.6m10.388.913A9.97 9.97 0 0 0 4.93 10.43"/><path fill="var(--duotone-fill-soft, #E2F2EE)" stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M12.001 22a2 2 0 1 0 0-4a2 2 0 0 0 0 4"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M21.9 7.1a14 14 0 0 0-1.413-1.237m-1.415 4.567a10 10 0 0 0-1.783-1.42m-1.045 5.748a5.97 5.97 0 0 0-2.762-1.572M21.501 1l-19 22"/></g>
    </svg>
  );
}

export function IconTarget({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill, #B9DFD5)" d="M12 20.149A8.149 8.149 0 1 0 12 3.85a8.149 8.149 0 0 0 0 16.298"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M6.238 17.762A8.149 8.149 0 0 1 17.762 6.238z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M12 20.149A8.149 8.149 0 1 0 12 3.85a8.149 8.149 0 0 0 0 16.298M12 .796v6.111M.796 12h6.111M12 23.204v-6.111M23.204 12h-6.111"/></g>
    </svg>
  );
}

export function IconBalance({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 14 14"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill, #B9DFD5)" d="M5.5 9.5h-5a2.5 2.5 0 0 0 5 0m8 0h-5a2.5 2.5 0 0 0 5 0"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.05" strokeLinecap="round" strokeLinejoin="round" d="M5.5 9.5L3 4L.5 9.5m5 0a2.5 2.5 0 0 1-5 0m5 0h-5m13 0L11 4L8.5 9.5m5 0a2.5 2.5 0 0 1-5 0m5 0h-5M1.5 4h11M7 4V2"/></g>
    </svg>
  );
}

export function IconCashMoney({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M14.9 10.194a.5.5 0 0 0-.298-.1H9.41a.5.5 0 0 0-.298.1c-2.15 1.642-4.556 4.82-4.556 7.346C4.555 21.105 6.54 23 12 23s7.446-1.895 7.446-5.46c0-2.526-2.396-5.704-4.546-7.346"/><path fill="var(--duotone-fill, #B9DFD5)" d="M12 18.451c-4.014 0-6.155-1.025-7-2.985a5.7 5.7 0 0 0-.445 2.071c0 3.565 1.985 5.46 7.445 5.46s7.446-1.895 7.446-5.46a5.7 5.7 0 0 0-.444-2.074c-.847 1.96-2.985 2.988-7.002 2.988"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M8.526 8.106h6.95"/><path fill="var(--duotone-fill, #B9DFD5)" stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M15.713 2.444a.497.497 0 0 0-.633-.695l-2.084.894l-.531-1.33a.496.496 0 0 0-.923 0l-.534 1.333l-2.084-.894a.496.496 0 0 0-.633.695c.58 1.004.988 2.1 1.204 3.239a.496.496 0 0 0 .497.435h4.035a.496.496 0 0 0 .497-.435a10.3 10.3 0 0 1 1.19-3.242z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M12.496 13.566v-.993m1.489.993h-2.014a1.333 1.333 0 0 0-.496 2.568l2.048.82a1.331 1.331 0 0 1-.497 2.569h-2.019m1.489.992v-.993"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M14.9 10.194a.5.5 0 0 0-.298-.1H9.41a.5.5 0 0 0-.298.1c-2.15 1.642-4.556 4.82-4.556 7.346C4.555 21.105 6.54 23 12 23s7.446-1.895 7.446-5.46c0-2.526-2.396-5.704-4.546-7.346"/></g>
    </svg>
  );
}

export function IconSparkles({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 14 14"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill, #B9DFD5)" d="m12.64 1.87l-.84 2.48a.41.41 0 0 0 0 .37l1.57 2.1a.4.4 0 0 1-.33.64h-2.62a.43.43 0 0 0-.33.17l-1.46 2.1a.4.4 0 0 1-.71-.11l-.78-2.5a.38.38 0 0 0-.26-.26l-2.5-.78a.4.4 0 0 1-.11-.71l2.14-1.51a.43.43 0 0 0 .17-.33V.91a.4.4 0 0 1 .6-.33l2.1 1.57a.41.41 0 0 0 .37.05l2.48-.84a.4.4 0 0 1 .51.51"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.05" strokeLinecap="round" strokeLinejoin="round" d="m12.64 1.87l-.84 2.48a.41.41 0 0 0 0 .37l1.57 2.1a.4.4 0 0 1-.33.64h-2.62a.43.43 0 0 0-.33.17l-1.46 2.1a.4.4 0 0 1-.71-.11l-.78-2.5a.38.38 0 0 0-.26-.26l-2.5-.78a.4.4 0 0 1-.11-.71l2.14-1.51a.43.43 0 0 0 .17-.33V.91a.4.4 0 0 1 .6-.33l2.1 1.57a.41.41 0 0 0 .37.05l2.48-.84a.4.4 0 0 1 .51.51m-5.6 5.09L.5 13.5"/></g>
    </svg>
  );
}

export function IconShield({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M1.957 4.133v7.305a11.775 11.775 0 0 0 7.861 10.969l1.072.396a3.22 3.22 0 0 0 2.22 0l1.072-.396a11.78 11.78 0 0 0 7.86-10.969V4.133a1.47 1.47 0 0 0-.893-1.344A23.2 23.2 0 0 0 12 1a23.2 23.2 0 0 0-9.15 1.789a1.47 1.47 0 0 0-.893 1.344"/><path fill="var(--duotone-highlight, #FFFFFF)" d="M12 1.001a23.2 23.2 0 0 0-9.15 1.788a1.47 1.47 0 0 0-.893 1.344v7.305a11.775 11.775 0 0 0 7.861 10.969l1.072.396c.356.13.731.197 1.11.197z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M1.957 4.133v7.305a11.775 11.775 0 0 0 7.861 10.969l1.072.396a3.22 3.22 0 0 0 2.22 0l1.072-.396a11.78 11.78 0 0 0 7.86-10.969V4.133a1.47 1.47 0 0 0-.893-1.344A23.2 23.2 0 0 0 12 1a23.2 23.2 0 0 0-9.15 1.789a1.47 1.47 0 0 0-.893 1.344"/><path fill="var(--duotone-fill, #B9DFD5)" d="M12 15.348a4.782 4.782 0 1 0 0-9.565a4.782 4.782 0 0 0 0 9.565"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M12 15.348a4.782 4.782 0 1 1 0-9.565z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M16.782 10.566A4.782 4.782 0 1 1 12 5.783"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="m10.087 10.088l1.55 1.162a.48.48 0 0 0 .654-.077l4.491-5.39"/></g>
    </svg>
  );
}

export function IconCatCommute({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 14 14"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-highlight, #FFFFFF)" d="M4.497 3.365h4.648s1.271 0 1.271 1.271s0 1.271-1.271 1.271H4.497s-1.271 0-1.271-1.271s0-1.271 1.271-1.271m6.12 7.308c-1.012 1.243-2.341 2.095-3.797 2.095c-1.454 0-2.782-.853-3.794-2.095c.641-1.745 2.1-2.49 3.796-2.49s3.153.747 3.795 2.49"/><path fill="var(--duotone-fill, #B9DFD5)" fillRule="evenodd" d="M12.564 5.39c0 1.804-.753 3.816-1.947 5.283c-.642-1.743-2.1-2.49-3.795-2.49c-1.696 0-3.155.745-3.796 2.49c1.012 1.242 2.34 2.094 3.794 2.094c-3.173 0-5.744-4.044-5.744-7.378S3.647.694 6.82.694s5.744 1.361 5.744 4.695M4.498 3.364a1.271 1.271 0 1 0 0 2.542h4.648a1.271 1.271 0 1 0 0-2.542z" clipRule="evenodd"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.05" strokeLinecap="round" strokeLinejoin="round" d="M4.497 3.365h4.648s1.271 0 1.271 1.271v0s0 1.271-1.271 1.271H4.497s-1.271 0-1.271-1.271v0s0-1.271 1.271-1.271"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.05" strokeLinecap="round" strokeLinejoin="round" d="M12.564 5.39c0 3.333-2.572 7.378-5.744 7.378S1.076 8.723 1.076 5.389S3.647.694 6.82.694s5.744 1.361 5.744 4.695"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.05" strokeLinecap="round" strokeLinejoin="round" d="M10.617 10.673c-1.012 1.243-2.341 2.095-3.797 2.095c-1.454 0-2.782-.85-3.794-2.092c.641-1.745 2.1-2.493 3.796-2.493s3.153.747 3.795 2.49m-8.473 1.593L1.076 13.27m10.78-1.004l1.068 1.003"/></g>
    </svg>
  );
}

export function IconCatShopping({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill, #B9DFD5)" d="M2.326 18.684a.61.61 0 0 1 .593-.463h3.824a.61.61 0 0 1 .593.462l.815 3.258A.852.852 0 0 1 7.326 23h-4.99a.852.852 0 0 1-.825-1.06z"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M2.92 18.22a.61.61 0 0 0-.595.464l-.814 3.257a.83.83 0 0 0 .199.771L6.7 18.22z"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="m14.39 17.25l-.478 5.735h-3.824L9.61 17.25H8.177a.956.956 0 0 1-.956-.956V14.11a4.917 4.917 0 0 1 4.31-4.962a4.78 4.78 0 0 1 5.248 4.756v2.39a.956.956 0 0 1-.955.956z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M16.78 14.86v-.956a4.779 4.779 0 1 0-9.56 0v.956m8.126 2.39h-.956l-.478 5.735h-3.823L9.61 17.25h-.956"/><path fill="var(--duotone-fill-soft, #E2F2EE)" stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M12 7.691a3.345 3.345 0 1 0 0-6.69a3.345 3.345 0 0 0 0 6.69"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M2.326 18.684a.61.61 0 0 1 .593-.463h3.824a.61.61 0 0 1 .593.462l.815 3.258A.852.852 0 0 1 7.326 23h-4.99a.852.852 0 0 1-.825-1.06z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="m3.397 18.22l.321-1.924a1.128 1.128 0 0 1 2.225 0l.322 1.925"/><path fill="var(--duotone-fill, #B9DFD5)" d="M16.664 18.684a.61.61 0 0 1 .593-.463h3.824a.61.61 0 0 1 .594.462l.814 3.259A.852.852 0 0 1 21.664 23h-4.99a.852.852 0 0 1-.825-1.058z"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M17.258 18.22a.61.61 0 0 0-.594.464l-.814 3.257a.83.83 0 0 0 .198.771l4.99-4.492z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M16.664 18.684a.61.61 0 0 1 .593-.463h3.824a.61.61 0 0 1 .594.462l.814 3.259A.852.852 0 0 1 21.664 23h-4.99a.852.852 0 0 1-.825-1.058z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="m17.736 18.22l.32-1.924a1.128 1.128 0 0 1 2.226 0l.321 1.925"/></g>
    </svg>
  );
}

export function IconCatCart({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M13.852 5.51H7.593a.48.48 0 0 0-.481.48v2.408h3.852z"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M7.112 8.398V5.99a.48.48 0 0 1 .481-.482h3.852"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M7.112 8.398V5.99a.48.48 0 0 1 .481-.482h3.852"/><path fill="var(--duotone-fill-soft, #E2F2EE)" stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M6.149 8.398L3.46 2.406a.48.48 0 0 0-.646-.238l-1.54.73a.48.48 0 0 0-.232.634l2.215 4.866z"/><path fill="gray" stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M5.668 21.879a1.444 1.444 0 1 0 0-2.889a1.444 1.444 0 0 0 0 2.889m10.591 0a1.444 1.444 0 1 0 0-2.889a1.444 1.444 0 0 0 0 2.889"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M23 2.62h-2.504a.48.48 0 0 0-.468.372L16.26 18.99H5.667"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M16.712 17.064H4.569a.48.48 0 0 1-.456-.33L1.545 9.033a.48.48 0 0 1 .457-.634h16.74z"/><path fill="var(--duotone-fill, #B9DFD5)" d="M9.09 14.658c-2.515 0-5.65-3.803-7.36-6.175a.48.48 0 0 0-.185.549l2.568 7.703a.48.48 0 0 0 .456.33h12.143l.564-2.408z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M16.712 17.064H4.569a.48.48 0 0 1-.456-.33L1.545 9.033a.48.48 0 0 1 .457-.634h16.74z"/><path fill="var(--duotone-fill, #B9DFD5)" stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="m10.963 8.398l3.515-3.515a.48.48 0 0 1 .674 0l3.59 3.515z"/></g>
    </svg>
  );
}

export function IconCatDining({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 14 14"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill, #B9DFD5)" d="M8.5 10V.5Zm0-9.5c4 2 4.5 7.5 4.5 9.5H8.5"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.05" strokeLinecap="round" strokeLinejoin="round" d="M8.5 13.5V.5c4 2 4.5 7.5 4.5 9.5H8.5M3.5.5v13M6 .5V3a2.5 2.5 0 0 1-2.5 2.5v0A2.5 2.5 0 0 1 1 3V.5"/></g>
    </svg>
  );
}

export function IconCatEntertainment({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill, #B9DFD5)" d="M23 16.984a2.39 2.39 0 0 0-1.435 2.19a2.392 2.392 0 0 0-4.782 0a2.392 2.392 0 0 0-4.783 0a2.393 2.393 0 0 0-4.082-1.691a2.4 2.4 0 0 0-.7 1.69a2.391 2.391 0 1 0-4.783 0A2.39 2.39 0 0 0 1 16.985V23h22z"/><path fill="gray" stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M23 11.522V2.913A1.913 1.913 0 0 0 21.087 1H2.913A1.913 1.913 0 0 0 1 2.913v8.609c0 1.056.857 1.913 1.913 1.913h18.174A1.913 1.913 0 0 0 23 11.522"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M19.174 1H4.826v12.435h14.348z"/><path fill="var(--duotone-highlight, #FFFFFF)" d="M18.218 1H4.826v12.435h.957z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M19.174 1H4.826v12.435h14.348zM1 4.826h3.826M1 9.609h3.826m14.348-4.783H23m-3.826 4.783H23M7.217 19.652a2.39 2.39 0 0 1 2.392 2.391V23H4.826v-.956a2.39 2.39 0 0 1 2.391-2.392m4.783 0a2.39 2.39 0 0 1 2.391 2.391V23H9.61v-.956A2.39 2.39 0 0 1 12 19.652"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M16.782 19.652a2.39 2.39 0 0 1 2.392 2.391V23H14.39v-.956a2.39 2.39 0 0 1 2.391-2.392M1 23h3.826v-.957A2.381 2.381 0 0 0 1 20.141"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M23 20.14a2.38 2.38 0 0 0-3.826 1.903V23H23m0-6.016a2.39 2.39 0 0 0-1.435 2.19a2.392 2.392 0 0 0-4.782 0a2.392 2.392 0 0 0-4.783 0a2.393 2.393 0 0 0-4.082-1.691a2.4 2.4 0 0 0-.7 1.69a2.391 2.391 0 1 0-4.783 0A2.39 2.39 0 0 0 1 16.985m1.435 2.189v.478m4.782-.478v.478M12 19.174v.478m4.783-.478v.478m4.782-.478v.478"/><path fill="var(--duotone-fill, #B9DFD5)" d="M15.54 8.109a.957.957 0 0 0 0-1.783L9.303 3.902a.478.478 0 0 0-.652.446v5.739a.478.478 0 0 0 .652.446z"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="m8.793 10.425l4.839-4.84l-4.328-1.683a.478.478 0 0 0-.652.446v5.739c0 .127.051.248.141.338"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M15.54 8.109a.957.957 0 0 0 0-1.783L9.303 3.902a.478.478 0 0 0-.652.446v5.739a.478.478 0 0 0 .652.446z"/></g>
    </svg>
  );
}

export function IconCatGaming({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-highlight, #FFFFFF)" d="M14.965 16.184a1.44 1.44 0 0 1-1.148 0l-6.79-2.97a.48.48 0 0 1-.288-.439V3.68a.48.48 0 0 1 .336-.456l6.887-2.153c.28-.088.58-.088.86 0l6.887 2.155a.48.48 0 0 1 .334.454v9.096a.48.48 0 0 1-.287.438z"/><path fill="var(--duotone-fill, #B9DFD5)" d="M14.391 6.262v10.043q.299 0 .574-.12l6.791-2.972a.48.48 0 0 0 .287-.438V3.68a.5.5 0 0 0-.075-.257z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M14.391 7.119v-.857M21.97 3.42l-7.578 2.842L6.813 3.42"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="m19.174 14.344l2.582-1.13a.48.48 0 0 0 .287-.439V3.68a.48.48 0 0 0-.336-.456L14.82 1.066a1.44 1.44 0 0 0-.861 0L7.072 3.22a.48.48 0 0 0-.333.46v2.84"/><path fill="var(--duotone-highlight, #FFFFFF)" stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M10.183 22.88a1.44 1.44 0 0 1-1.148 0l-6.791-2.971a.48.48 0 0 1-.287-.438v-9.097a.48.48 0 0 1 .336-.456l6.886-2.153c.28-.088.581-.088.861 0l6.887 2.155a.48.48 0 0 1 .336.456v9.095a.48.48 0 0 1-.287.438z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M9.609 23V12.957m7.579-2.842l-7.579 2.842l-7.578-2.842"/><path fill="var(--duotone-fill, #B9DFD5)" stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M9.609 12.957V23c.198 0 .392-.041.574-.12l6.79-2.971a.48.48 0 0 0 .288-.438v-9.097a.5.5 0 0 0-.075-.257z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M14.391 3.153a.24.24 0 0 1 .24.24"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M14.152 3.392a.24.24 0 0 1 .24-.239m0 .478a.24.24 0 0 1-.24-.239"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M14.63 3.392a.24.24 0 0 1-.239.24M19.652 6.5a.24.24 0 0 1 .239.24m-.478 0a.24.24 0 0 1 .239-.24"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M19.652 6.979a.24.24 0 0 1-.24-.24"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M19.891 6.74a.24.24 0 0 1-.24.239m.001 4.304a.24.24 0 0 1 .239.24m-.478-.001a.24.24 0 0 1 .239-.239m0 .478a.24.24 0 0 1-.24-.239"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M19.891 11.522a.24.24 0 0 1-.24.24m-4.781 2.391a.24.24 0 0 1 .239.239m-.479 0a.24.24 0 0 1 .24-.24m0 .478a.24.24 0 0 1-.24-.238"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M15.109 14.392a.24.24 0 0 1-.24.239m-1.434 1.913a.24.24 0 0 1 .239.239m-.478 0a.24.24 0 0 1 .239-.24"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M13.435 17.022a.24.24 0 0 1-.24-.24"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M13.674 16.783a.24.24 0 0 1-.24.239M12 18.935a.24.24 0 0 1 .24.24m-.48-.001a.24.24 0 0 1 .24-.239m0 .478a.24.24 0 0 1-.24-.239"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M12.24 19.174a.24.24 0 0 1-.24.24m-4.782-.479a.24.24 0 0 1 .239.24m-.478-.001a.24.24 0 0 1 .239-.239m0 .478a.24.24 0 0 1-.24-.239"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M7.457 19.174a.24.24 0 0 1-.24.24m-2.869-5.261a.24.24 0 0 1 .24.239m-.479 0a.24.24 0 0 1 .239-.24m0 .478a.24.24 0 0 1-.24-.238m.479 0a.24.24 0 0 1-.239.239m5.261-4.783a.24.24 0 0 1 .239.24m-.478 0a.24.24 0 0 1 .239-.24"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M9.609 10.327a.24.24 0 0 1-.24-.24"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M9.848 10.088a.24.24 0 0 1-.24.239"/></g>
    </svg>
  );
}

export function IconCatIt({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill, #B9DFD5)" d="M18.218 1.478H5.783A1.913 1.913 0 0 0 3.87 3.391v7.652a1.913 1.913 0 0 0 1.913 1.914h12.435a1.913 1.913 0 0 0 1.913-1.914V3.391a1.913 1.913 0 0 0-1.913-1.913"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M5.783 12.957h1.195L18.444 1.49a2 2 0 0 0-.226-.013H5.783A1.913 1.913 0 0 0 3.87 3.391v7.652a1.913 1.913 0 0 0 1.913 1.914"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M18.218 1.478H5.783A1.913 1.913 0 0 0 3.87 3.391v7.652a1.913 1.913 0 0 0 1.913 1.914h12.435a1.913 1.913 0 0 0 1.913-1.914V3.391a1.913 1.913 0 0 0-1.913-1.913"/><path fill="var(--duotone-fill-soft, #E2F2EE)" stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M22.93 20.89a1.227 1.227 0 0 1-1.155 1.632H2.225a1.224 1.224 0 0 1-1.155-1.633l2.162-6.128a2.7 2.7 0 0 1 2.55-1.805h12.436a2.7 2.7 0 0 1 2.549 1.805z"/><path fill="gray" stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M15.348 22.522H8.652l.956-2.87h4.783z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M5.778 15.826h.956m1.913 0h.957m4.783 0h.956m1.913 0h.957m-6.696 0h.957M4.821 17.74h.957m1.912 0h8.61m1.913 0h.956"/></g>
    </svg>
  );
}

export function IconCatTravel({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill, #B9DFD5)" d="M12 1a2.39 2.39 0 0 1 2.391 2.391v3.497l7.961 7.025a1.913 1.913 0 0 1-1.265 3.348c-.913 0-.921-.237-6.696-4.305v6.157l1.472 1.42A1.436 1.436 0 0 1 14.87 23c-.957 0-2.87-1.435-2.87-1.435S10.087 23 9.13 23a1.435 1.435 0 0 1-.993-2.467l1.472-1.42V13.88a.479.479 0 0 0-.755-.39c-5.02 3.556-5.07 3.772-5.94 3.772a1.914 1.914 0 0 1-1.266-3.348l7.96-7.025V3.391A2.39 2.39 0 0 1 12 1"/><path fill="var(--duotone-highlight, #FFFFFF)" d="M12 21.565S10.087 23 9.13 23a1.435 1.435 0 0 1-.993-2.467l1.472-1.42V13.88a.479.479 0 0 0-.755-.39c-5.02 3.556-5.07 3.772-5.94 3.772a1.914 1.914 0 0 1-1.266-3.348l7.96-7.025V3.391A2.39 2.39 0 0 1 12 1z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="m14.399 6.896l-.008-.008V3.391a2.391 2.391 0 1 0-4.782 0v3.497l-7.961 7.025a1.913 1.913 0 0 0 1.265 3.348c.567 0 .787-.096 2.262-1.142m4.434.977v2.017l-1.472 1.42a1.435 1.435 0 0 0 .994 2.466C10.087 23 12 21.565 12 21.565s1.913 1.434 2.87 1.434a1.435 1.435 0 0 0 .993-2.467l-1.472-1.42v-6.156c5.774 4.068 5.782 4.304 6.696 4.304a1.914 1.914 0 0 0 1.265-3.348l-5.079-4.48M1 23L23 1"/></g>
    </svg>
  );
}

export function IconCatLounge({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M12 21.087v-3.826m5.74-1.913a2.44 2.44 0 0 0 2.288-1.876l.581-2.907M6.261 15.348a2.44 2.44 0 0 1-2.288-1.876l-.581-2.907"/><path fill="var(--duotone-fill, #B9DFD5)" d="M17.74 5.783c0 1.434-2.392 7.93-2.392 7.93A15.7 15.7 0 0 0 12 13.434a15.7 15.7 0 0 0-3.347.277S6.26 7.217 6.26 5.782c0-2.39 2.221-4.505 4.737-4.734c.316-.029.65-.048 1.004-.048s.68.02.995.048c2.525.23 4.743 2.343 4.743 4.735"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M10.998 4.597q.473-.046 1.004-.048c.531-.002.68.019.995.048a5.43 5.43 0 0 1 4.368 3.043a9 9 0 0 0 .375-1.857c0-2.392-2.218-4.506-4.743-4.735C12.681 1.019 12.347 1 12 1c-.346 0-.688.02-1.004.048c-2.514.23-4.735 2.343-4.735 4.735a8.8 8.8 0 0 0 .383 1.857a5.42 5.42 0 0 1 4.354-3.043"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M17.74 5.783c0 1.434-2.392 7.93-2.392 7.93A15.7 15.7 0 0 0 12 13.434a15.7 15.7 0 0 0-3.347.277S6.26 7.217 6.26 5.782c0-2.39 2.221-4.505 4.737-4.734c.316-.029.65-.048 1.004-.048s.68.02.995.048c2.525.23 4.743 2.343 4.743 4.735"/><path fill="gray" stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M12.001 23a.957.957 0 1 0 0-1.913A.957.957 0 0 0 12 23m4.783 0a.956.956 0 1 0 0-1.913a.956.956 0 0 0 0 1.913m-9.565 0a.957.957 0 1 0 0-1.913a.957.957 0 0 0 0 1.913"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M7.218 21.087A6 6 0 0 1 12 19.174a6 6 0 0 1 4.783 1.913"/><path fill="var(--duotone-fill, #B9DFD5)" stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M5.305 10.087a.48.48 0 0 1-.479.478h-2.87a.48.48 0 0 1-.477-.478a1.913 1.913 0 1 1 3.826 0m17.217 0a.48.48 0 0 1-.478.478h-2.87a.48.48 0 0 1-.478-.478a1.913 1.913 0 1 1 3.826 0m-4.782 4.955v1.262a.957.957 0 0 1-.957.957H7.218a.957.957 0 0 1-.957-.957v-1.262a.96.96 0 0 1 .65-.909a16 16 0 0 1 1.742-.42A15.7 15.7 0 0 1 12 13.434a16.5 16.5 0 0 1 5.08.698a.965.965 0 0 1 .66.909"/></g>
    </svg>
  );
}

export function IconCatForeignFx({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><g clip-path="url(#SVGXv8lpc2Y)"><path fill="var(--duotone-fill, #B9DFD5)" d="M11.997 22.997c6.074 0 10.997-4.924 10.997-10.997S18.072 1.003 11.997 1.003S1 5.927 1 12s4.924 10.997 10.997 10.997"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M3.87 13.927a10.997 10.997 0 0 1 15.613-9.984a10.997 10.997 0 1 0-12.101 18.04a10.97 10.97 0 0 1-3.513-8.056"/><path fill="var(--duotone-fill, #B9DFD5)" d="M12.385 5.626a2.152 2.152 0 0 0 1.966 3.026h.413a2.87 2.87 0 0 1 2.391 1.278l2.121 3.183a2.87 2.87 0 0 0 2.39 1.277h1.073a11.01 11.01 0 0 0-2.837-10.041h-5.547a2.15 2.15 0 0 0-1.97 1.277M8.897 17.4l1.304-1.465A2.87 2.87 0 0 0 10.085 12l-1.072-1.072a2.87 2.87 0 0 0-2.03-.841H1.168a11.01 11.01 0 0 0 7.005 12.228v-3.007c0-.703.258-1.382.725-1.907"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M3.869 13.927a11 11 0 0 1 .69-3.84H1.165a11.01 11.01 0 0 0 6.216 11.896a10.96 10.96 0 0 1-3.513-8.056"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M13.4 22.908a10.99 10.99 0 1 1 9.499-9.454"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M1.165 10.087h5.818a2.87 2.87 0 0 1 2.03.84L10.083 12a2.87 2.87 0 0 1 .116 3.935L8.897 17.4a2.87 2.87 0 0 0-.725 1.906v3.008M19.897 4.35h-5.546a2.152 2.152 0 1 0 0 4.303h.413a2.87 2.87 0 0 1 2.39 1.277l1.084 1.625"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M18.213 22.997a4.781 4.781 0 1 0 0-9.562a4.781 4.781 0 0 0 0 9.562"/><path fill="var(--duotone-highlight, #FFFFFF)" d="M14.832 21.596a4.782 4.782 0 0 1 6.763-6.762z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M18.213 22.997a4.781 4.781 0 1 0 0-9.562a4.781 4.781 0 0 0 0 9.562m0-2.869v.957m0-5.738v.956"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M16.3 20.128h2.87a.956.956 0 1 0 0-1.912h-1.913a.956.956 0 1 1 0-1.913h2.869"/></g><defs><clipPath id="SVGXv8lpc2Y"><path fill="var(--duotone-highlight, #FFFFFF)" d="M0 0h24v24H0z"/></clipPath></defs></g>
    </svg>
  );
}

export function IconCatTelco({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill, #B9DFD5)" d="M23 11.522v7.652h-7.652v-7.652a.956.956 0 0 1 .956-.957h5.74a.957.957 0 0 1 .956.957"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M22.713 10.839a.95.95 0 0 0-.67-.274h-5.739a.956.956 0 0 0-.956.957v6.681z"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M11.522 1H2.913A1.92 1.92 0 0 0 1 2.913v5.74a1.92 1.92 0 0 0 1.913 1.912h8.609a1.913 1.913 0 0 0 1.913-1.913V2.913A1.913 1.913 0 0 0 11.522 1"/><path fill="var(--duotone-highlight, #FFFFFF)" d="M2.913 1A1.92 1.92 0 0 0 1 2.913v5.74a1.9 1.9 0 0 0 .752 1.507L10.912 1z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="m8.174 22.522l1.913-1.913l-1.913-1.913M23 11.522v7.652h-7.652v-7.652a.956.956 0 0 1 .956-.957h5.74a.957.957 0 0 1 .956.957"/><path fill="var(--duotone-highlight, #FFFFFF)" stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M23 19.174v2.87a.957.957 0 0 1-.957.956h-5.739a.956.956 0 0 1-.956-.957v-2.869z"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M4.347 15.826A4.783 4.783 0 0 0 9.13 20.61h.956m9.087-19.132L17.26 3.391l1.913 1.913"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M23 8.174a4.783 4.783 0 0 0-4.783-4.783h-.957m-3.825-.478v.957H1v-.957A1.92 1.92 0 0 1 2.913 1h8.609a1.913 1.913 0 0 1 1.913 1.913m0 .957v4.782a1.913 1.913 0 0 1-1.913 1.913H2.913A1.92 1.92 0 0 1 1 8.652V3.87zM3.391 5.783h4.304M3.391 7.696h1.913"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" d="M19.174 21.326a.24.24 0 0 1 0-.478m0 .478a.24.24 0 0 0 0-.478"/></g>
    </svg>
  );
}

export function IconCatHealth({ size = 18, className = "", style }: DuotoneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
      aria-hidden="true"
    >
      <g fill="none"><path fill="var(--duotone-fill, #B9DFD5)" d="M10.762 12.488c-.368-4.915-.675-9.145-.675-9.565a1.913 1.913 0 0 1 3.826 0c0 .423-.307 4.653-.675 9.571l-.287 3.826a3127 3127 0 0 1-.479 6.256a.478.478 0 0 1-.947 0c-.146-1.899-.31-4.067-.479-6.256z"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M12 3.381a1.91 1.91 0 0 1 1.807 1.31c.067-.978.106-1.62.106-1.768a1.913 1.913 0 0 0-3.826 0c0 .151.04.793.106 1.77A1.91 1.91 0 0 1 12 3.382"/><path fill="var(--duotone-fill, #B9DFD5)" d="M10.115 3.486c-2.524-3.05-6.3.49-8.763 1.208a.49.49 0 0 0-.333.325a.47.47 0 0 0 .102.447c1.442 1.596 5.39 2.881 9.272 2.03m3.492-4.01c2.523-3.05 6.298.49 8.762 1.208a.49.49 0 0 1 .333.325a.47.47 0 0 1-.102.447c-1.441 1.596-5.39 2.881-9.272 2.03"/><path fill="var(--duotone-fill, #B9DFD5)" d="M13.885 3.486c2.523-3.05 6.298.49 8.762 1.208a.49.49 0 0 1 .333.325a.47.47 0 0 1-.102.447c-1.441 1.596-5.39 2.881-9.272 2.03"/><path fill="var(--duotone-fill-soft, #E2F2EE)" d="M2.593 6.558c2.37-1.138 5.373-3.263 7.642-1.333l-.12-1.739c-2.524-3.05-6.3.49-8.763 1.208a.49.49 0 0 0-.333.325a.47.47 0 0 0 .102.447a5.4 5.4 0 0 0 1.472 1.092m18.814 0c-2.37-1.135-5.373-3.259-7.642-1.329l.12-1.739c2.524-3.054 6.3.485 8.763 1.204a.49.49 0 0 1 .333.325a.47.47 0 0 1-.102.447a5.4 5.4 0 0 1-1.472 1.092"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M10.115 3.486c-2.524-3.05-6.3.49-8.763 1.208a.49.49 0 0 0-.333.325a.47.47 0 0 0 .102.447c1.442 1.596 5.39 2.881 9.272 2.03m3.492-4.01c2.523-3.05 6.298.49 8.762 1.208a.49.49 0 0 1 .333.325a.47.47 0 0 1-.102.447c-1.441 1.596-5.39 2.881-9.272 2.03m1.508 2.078c1.865.437 3.12 1.257 3.12 2.2c0 1.441-1.07 2.063-2.487 2.33a21.4 21.4 0 0 1-3.747.202a12.8 12.8 0 0 0-3.084.287c-1.195.309-1.982.914-1.982 2.045c0 1.948 2.267 2.338 5.07 2.338c0 0 3.506 0 2.336 3.118"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M16.831 15.7c.16.286.24.61.234.938c0 1.948-2.268 2.338-5.07 2.338c0 0-3.506 0-2.338 3.118m-.773-12.52c-1.865.437-3.119 1.257-3.119 2.2a2.01 2.01 0 0 0 1.159 1.9m3.838-1.186c-.368-4.915-.675-9.145-.675-9.565a1.913 1.913 0 0 1 3.826 0c0 .423-.307 4.653-.675 9.571"/><path stroke="var(--duotone-stroke, #146356)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" d="M12.95 16.314c-.166 2.189-.331 4.357-.478 6.256a.478.478 0 0 1-.948 0c-.146-1.899-.31-4.067-.479-6.256"/></g>
    </svg>
  );
}

export function CategoryDuotoneIcon({ code, size = 17 }: { code: string; size?: number }) {
  switch (code) {
    case "ALL":
      return <IconSparkles size={size} />;
    case "COMMUTE":
      return <IconCatCommute size={size} />;
    case "SHOPPING":
      return <IconCatShopping size={size} />;
    case "UP2ME_SHOPPING":
      return <IconCatCart size={size} />;
    case "DINING":
      return <IconCatDining size={size} />;
    case "ENTERTAINMENT":
      return <IconCatEntertainment size={size} />;
    case "UP2ME_ENT_IT":
      return <IconCatGaming size={size} />;
    case "IT_CLOUD":
      return <IconCatIt size={size} />;
    case "TRAVEL_HEALTH":
    case "UP2ME_TRAVEL":
      return <IconCatTravel size={size} />;
    case "AIRPORT_LOUNGE":
      return <IconCatLounge size={size} />;
    case "FOREIGN_FX":
      return <IconCatForeignFx size={size} />;
    case "UTILITY_TELCO":
      return <IconCatTelco size={size} />;
    case "INSURANCE":
      return <IconShield size={size} />;
    case "UP2ME_HEALTH":
      return <IconCatHealth size={size} />;
    case "GENERAL":
    default:
      return <IconSparkCard size={size} />;
  }
}

export function StrategyDuotoneIcon({ mode, size = 16 }: { mode: StrategyMode; size?: number }) {
  switch (mode) {
    case "BALANCED_EFFECTIVE_VALUE":
      return <IconBalance size={size} />;
    case "CASHBACK_FIRST":
      return <IconCashMoney size={size} />;
    case "POINTS_FIRST":
      return <IconSparkles size={size} />;
    case "FEE_WAIVER_PUSH":
      return <IconTarget size={size} />;
    case "INSURANCE_SAFETY_FIRST":
      return <IconShield size={size} />;
  }
}
