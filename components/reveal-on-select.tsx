"use client";

import { useEffect, useRef } from "react";

/** Po výběru jiné poptávky odroluje k detailu, když není vidět (na mobilu je pod tabulkou). */
export function RevealOnSelect({ selected }: { selected?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!selected || !ref.current) return;
    const { top } = ref.current.getBoundingClientRect();
    if (top < 0 || top > window.innerHeight * 0.7) ref.current.scrollIntoView();
  }, [selected]);
  return <span ref={ref} aria-hidden="true" className="block scroll-mt-4" />;
}
