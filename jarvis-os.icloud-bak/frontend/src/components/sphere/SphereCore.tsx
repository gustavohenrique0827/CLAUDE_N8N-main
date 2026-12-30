import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Mesh } from "three";

interface SphereCoreProps {
  color: [number, number, number];
  intensity: number;
}

/**
 * Bright pulsing core + a slightly larger wireframe hologram shell — layered on top of
 * the shader-driven outer sphere. This is what turns "glowing ball" into "energy core
 * with a holographic containment field," which reads much closer to the sci-fi reference.
 */
export function SphereCore({ color, intensity }: SphereCoreProps) {
  const coreRef = useRef<Mesh>(null);
  const wireRef = useRef<Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (coreRef.current) {
      const pulse = 0.55 + Math.sin(t * 2.4) * 0.06 + intensity * 0.12;
      coreRef.current.scale.setScalar(pulse);
    }
    if (wireRef.current) {
      wireRef.current.rotation.y += delta * 0.3;
      wireRef.current.rotation.x += delta * 0.11;
    }
  });

  const [r, g, b] = color;
  const coreColor = new THREE.Color(r, g, b).lerp(new THREE.Color(1, 1, 1), 0.5);
  const wireColor = new THREE.Color(r, g, b);

  return (
    <>
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[1, 4]} />
        <meshBasicMaterial color={coreColor} transparent opacity={0.9} toneMapped={false} />
      </mesh>

      <mesh ref={wireRef} scale={1.22}>
        <icosahedronGeometry args={[1, 1]} />
        <meshBasicMaterial color={wireColor} wireframe transparent opacity={0.5} toneMapped={false} />
      </mesh>
    </>
  );
}
