"use client";

import { useEffect } from "react";

declare global {
  interface Window { __ruvonLaptopDispose?: () => void }
}

export function HeroLaptop() {
  useEffect(() => {
    const script = document.createElement("script");
    script.type = "module";
    script.src = "/macbook-scene.js";
    document.body.appendChild(script);
    return () => {
      window.__ruvonLaptopDispose?.();
      script.remove();
    };
  }, []);

  return <div className="laptop-scene" role="img" aria-label="A 3D Space Black laptop with colorful code on its screen">
    <canvas className="laptop-canvas" id="laptop-canvas" aria-hidden="true" />
  </div>;
}
