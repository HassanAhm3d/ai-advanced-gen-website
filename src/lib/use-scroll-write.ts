/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
'use client';
import { useEffect, useRef } from 'react';
import type { MotionValue } from 'framer-motion';

/*
 * Applies scroll-derived styles via direct JS writes on every value change,
 * instead of binding MotionValues into `motion.div style`. Framer promotes
 * those bindings to native ScrollTimeline/WAAPI animations in Chromium, which
 * desync from the real scroll position (elements freeze at stale opacity or
 * transform until a reload re-initializes the timeline). Writing styles
 * imperatively keeps everything on the reliable JS path.
 */
export function useScrollWrite<T extends HTMLElement>(
  value: MotionValue<number>,
  write: (el: T, v: number) => void,
) {
  const ref = useRef<T>(null);
  const writeRef = useRef(write);
  writeRef.current = write;

  useEffect(() => {
    const apply = (v: number) => {
      if (ref.current) writeRef.current(ref.current, v);
    };
    apply(value.get()); // sync immediately on mount (handles mid-page loads)
    return value.on('change', apply);
  }, [value]);

  return ref;
}

/* Multi-keyframe linear interpolation with edge clamping — mirrors the
   mapping semantics of framer-motion's useTransform(value, inputs, outputs). */
export function mapRange(v: number, inputs: number[], outputs: number[]): number {
  if (v <= inputs[0]) return outputs[0];
  const last = inputs.length - 1;
  if (v >= inputs[last]) return outputs[last];
  let i = 1;
  while (inputs[i] < v) i++;
  const t = (v - inputs[i - 1]) / (inputs[i] - inputs[i - 1]);
  return outputs[i - 1] + (outputs[i] - outputs[i - 1]) * t;
}
