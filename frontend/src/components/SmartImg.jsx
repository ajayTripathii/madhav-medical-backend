import React, { useEffect, useRef, useState } from "react";
import { Pill } from "lucide-react";

/**
 * Image that always fills its (sized) parent with object-fit: cover.
 * A branded gradient sits underneath, so there is never a blank box while loading
 * or if the remote image fails.
 */
export default function SmartImg({ src, alt, label, className = "", eager = false, fit = "cover", position = "center" }) {
  const [state, setState] = useState("loading");
  const ref = useRef(null);
  useEffect(() => {
    setState("loading");
    const el = ref.current;
    if (el && el.complete && el.naturalWidth > 0) setState("loaded");
  }, [src]);
  return (
    <span className={`simg ${className} is-${state}`}>
      <span className="simg-fallback" aria-hidden="true">
        <span className="simg-fallback-icon"><Pill /></span>
        <span className="simg-fallback-label">{label || alt}</span>
      </span>
      {state !== "error" && (
        <img
          ref={ref} src={src} alt={alt}
          loading={eager ? "eager" : "lazy"} decoding="async"
          style={{ objectFit: fit, objectPosition: position }}
          onLoad={() => setState("loaded")} onError={() => setState("error")}
        />
      )}
    </span>
  );
}
