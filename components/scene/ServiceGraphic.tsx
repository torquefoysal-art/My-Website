"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const Blueprint = dynamic(() => import("./Blueprint"), { ssr: false });

export function ServiceGraphic({ index }: { index: number }) {
  const area = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!document.createElement("canvas").getContext("webgl2")) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(area.current!);
    return () => observer.disconnect();
  }, []);
  return <div className="service-graphic" ref={area} aria-hidden="true">
    {visible && <Blueprint index={index} />}
  </div>;
}
