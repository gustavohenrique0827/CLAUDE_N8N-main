import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useSphereReactivity } from "../../hooks/useSphereReactivity";
import { sphereFragmentShader, sphereVertexShader } from "./sphereShaders";
import { OrbitalRings } from "./OrbitalRings";
import { SphereCore } from "./SphereCore";
import { SynapseNetwork } from "./SynapseNetwork";
import { ParticleField } from "./ParticleField";
import { AgentConstellation } from "./AgentConstellation";

interface SphereSceneProps {
  lowPower: boolean;
}

export function SphereScene({ lowPower }: SphereSceneProps) {
  const { mode, micVolume, baseColor, pulseSpeed } = useSphereReactivity();
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const interactionRef = useRef<THREE.Group>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPulseSpeed: { value: pulseSpeed },
      uMicVolume: { value: micVolume },
      uIntensity: { value: mode === "thinking" ? 1.6 : mode === "speaking" ? 1.2 : 0.8 },
      uColor: { value: new THREE.Color(...baseColor) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useFrame((state, delta) => {
    if (materialRef.current) {
      uniforms.uTime.value = state.clock.elapsedTime;
      uniforms.uPulseSpeed.value = THREE.MathUtils.lerp(uniforms.uPulseSpeed.value, pulseSpeed, delta * 2);
      uniforms.uMicVolume.value = THREE.MathUtils.lerp(uniforms.uMicVolume.value, micVolume, delta * 6);
      uniforms.uIntensity.value = THREE.MathUtils.lerp(
        uniforms.uIntensity.value,
        mode === "thinking" ? 1.6 : mode === "speaking" ? 1.2 : mode === "error" ? 1.0 : 0.8,
        delta * 3
      );
      uniforms.uColor.value.setRGB(...baseColor);
    }

    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.08;
    }

    // Cursor-follow tilt — the whole core leans gently toward the pointer,
    // damped so it reads as cinematic weight rather than snapping to the mouse.
    if (interactionRef.current) {
      const targetY = state.pointer.x * 0.5;
      const targetX = -state.pointer.y * 0.35;
      interactionRef.current.rotation.y = THREE.MathUtils.damp(
        interactionRef.current.rotation.y,
        targetY,
        3,
        delta
      );
      interactionRef.current.rotation.x = THREE.MathUtils.damp(
        interactionRef.current.rotation.x,
        targetX,
        3,
        delta
      );
    }
  });

  const geometryDetail = lowPower ? 48 : 96;
  const intensity = mode === "thinking" ? 1.6 : mode === "speaking" ? 1.2 : mode === "error" ? 1.0 : 0.8;

  return (
    <group>
      <ambientLight intensity={0.4} />
      <pointLight position={[3, 3, 3]} intensity={1.2} color={new THREE.Color(...baseColor)} />
      <pointLight position={[-3, -2, -3]} intensity={0.6} color="#ffffff" />

      <group ref={interactionRef}>
      <mesh ref={meshRef}>
        <icosahedronGeometry args={[1, geometryDetail / 16]} />
        <shaderMaterial
          ref={materialRef}
          vertexShader={sphereVertexShader}
          fragmentShader={sphereFragmentShader}
          uniforms={uniforms}
          transparent
          side={THREE.DoubleSide}
        />
      </mesh>

      <group scale={0.55}>
        <SphereCore color={baseColor} intensity={intensity} />
      </group>

      {/* Abstract brain texture — two restrained shells (the first pass with 3 heavy,
          overlapping shells + a miscalibrated point shader is what read as "horrível";
          this is the smaller, corrected version). */}
      <SynapseNetwork
        color={baseColor}
        intensity={intensity}
        nodeCount={lowPower ? 60 : 110}
        neighborLinks={2}
        longRangeRatio={0.25}
        radius={0.96}
        tilt={[0.3, 0, 0.1]}
        rotationSpeed={0.06}
        rotationAxis={[0, 1, 0.15]}
        baseOpacity={0.09}
        nodeSize={0.018}
      />
      {!lowPower && (
        <SynapseNetwork
          color={baseColor}
          intensity={intensity}
          nodeCount={70}
          neighborLinks={2}
          longRangeRatio={0.2}
          radius={1.12}
          tilt={[1.1, 0, 0.4]}
          rotationSpeed={-0.04}
          rotationAxis={[0.2, 1, 0.3]}
          baseOpacity={0.06}
          nodeSize={0.015}
        />
      )}

      {/* The real agent roster — connects the hologram to actual Aurora state
          instead of being pure decoration. */}
      {!lowPower && <AgentConstellation color={baseColor} radius={1.42} />}

      {!lowPower && <ParticleField color={baseColor} active={mode === "thinking" || mode === "listening"} />}
      <OrbitalRings color={baseColor} active={mode === "thinking" || mode === "listening" || mode === "speaking"} />
      </group>
    </group>
  );
}
