import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { EffectComposer, Bloom, Vignette, ChromaticAberration } from "@react-three/postprocessing";
import { Vector2 } from "three";
import { SphereScene } from "./SphereScene";

function FpsWatcher({ onLowFps }: { onLowFps: () => void }) {
  const frameTimes = useRef<number[]>([]);
  const flaggedRef = useRef(false);

  useFrame((_, delta) => {
    if (flaggedRef.current) return;
    frameTimes.current.push(delta);
    if (frameTimes.current.length > 90) frameTimes.current.shift();
    if (frameTimes.current.length < 60) return;

    const avgDelta = frameTimes.current.reduce((a, b) => a + b, 0) / frameTimes.current.length;
    const fps = 1 / avgDelta;
    if (fps < 30) {
      flaggedRef.current = true;
      onLowFps();
    }
  });

  return null;
}

function CssPulseFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-40 w-40 rounded-full bg-jarvis-cyan/30 shadow-glow animate-pulseGlow blur-[1px]" />
    </div>
  );
}

/** The visual "heart" of Aurora. Falls back to a cheap CSS pulse if 3D is unsupported, reduced-motion is requested, or sustained FPS drops below 30. */
export function EnergySphere() {
  const [lowPower, setLowPower] = useState(false);
  const [renderFailed, setRenderFailed] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) setLowPower(true);
  }, []);

  if (renderFailed) {
    return <CssPulseFallback />;
  }

  return (
    <div className="h-full w-full">
      <Canvas
        camera={{ position: [0, 0, 3.2], fov: 45 }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener(
            "webglcontextlost",
            (e) => {
              e.preventDefault();
              setRenderFailed(true);
            },
            { once: true }
          );
        }}
      >
        <Suspense fallback={null}>
          <SphereScene lowPower={lowPower} />
          <FpsWatcher onLowFps={() => setLowPower(true)} />
          {!lowPower && (
            <EffectComposer>
              <Bloom intensity={1.7} luminanceThreshold={0.2} luminanceSmoothing={0.4} mipmapBlur radius={0.8} />
              <ChromaticAberration offset={new Vector2(0.0012, 0.0012)} radialModulation={false} modulationOffset={0} />
              <Vignette darkness={0.95} offset={0.25} />
            </EffectComposer>
          )}
        </Suspense>
      </Canvas>
    </div>
  );
}
