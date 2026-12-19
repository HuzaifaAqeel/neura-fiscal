"use client";
/** The particle Roll Forward N for page heroes, on the shared engine. */
import Particles from "./Particles";

export default function ParticleN({
  className = "",
  variant = "hero",
}: {
  className?: string;
  variant?: "hero" | "footer" | "small";
}) {
  return (
    <div className={`particle-n particle-n--${variant} ${className}`.trim()} aria-hidden="true">
      <Particles shapes={["n"]} rotate="sway" scale={0.36} cursor={variant === "hero"}
        density={variant === "small" ? 0.62 : 1} />
    </div>
  );
}
