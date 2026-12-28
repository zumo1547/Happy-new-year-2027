"use client";

import { ReactNode, useEffect, useRef, useState } from "react";

export function ScrollReveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const element = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const target = element.current;
    if (!target || !("IntersectionObserver" in window)) { setVisible(true); return; }
    document.documentElement.classList.add("has-scroll-reveal");
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return <div ref={element} className={`scroll-reveal ${visible ? "is-visible" : ""} ${className}`}>{children}</div>;
}
