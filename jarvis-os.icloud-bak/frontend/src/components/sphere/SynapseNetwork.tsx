import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { synapseFragmentShader, synapseVertexShader } from "./synapseShaders";
import { fibonacciSpherePoints } from "./sphereMath";

interface SynapseNetworkProps {
  color: [number, number, number];
  intensity: number;
  nodeCount?: number;
  /** Nearest neighbors each node wires to locally — higher = denser mesh. */
  neighborLinks?: number;
  /** Fraction of nodeCount added as random long-range links (connectome, not lattice). */
  longRangeRatio?: number;
  /** Scale of the whole shell relative to the core (1.0 = hugs the energy sphere). */
  radius?: number;
  /** Static tilt so stacked shells don't share one axis of symmetry. */
  tilt?: [number, number, number];
  rotationSpeed?: number;
  rotationAxis?: [number, number, number];
  baseOpacity?: number;
  /** World-space point size (three.js sizeAttenuation units) — keep small, ~0.015-0.03. */
  nodeSize?: number;
}

/**
 * One shell of neuron nodes wired by synapse lines — the abstract "brain" texture
 * layered under the labeled AgentConstellation. Edges pulse with traveling light
 * on top of a dim, always-visible base glow. Nodes use plain THREE.PointsMaterial
 * (sizeAttenuation) deliberately — a custom per-point size shader here previously
 * had a miscalibrated pixel-size constant that blew every point up to cover the
 * screen; PointsMaterial's built-in attenuation is proven safe at this scale.
 */
export function SynapseNetwork({
  color,
  intensity,
  nodeCount = 90,
  neighborLinks = 2,
  longRangeRatio = 0.3,
  radius = 0.98,
  tilt = [0, 0, 0],
  rotationSpeed = 0.08,
  rotationAxis = [0, 1, 0],
  baseOpacity = 0.1,
  nodeSize = 0.02,
}: SynapseNetworkProps) {
  const groupRef = useRef<THREE.Group>(null);
  const lineMaterialRef = useRef<THREE.ShaderMaterial>(null);

  const nodePositions = useMemo(() => fibonacciSpherePoints(nodeCount), [nodeCount]);

  const nodeBuffer = useMemo(() => {
    const positions = new Float32Array(nodePositions.length * 3);
    nodePositions.forEach((p, i) => {
      positions[i * 3] = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = p.z;
    });
    return positions;
  }, [nodePositions]);

  const edgeBuffers = useMemo(() => {
    const edgeKey = (a: number, b: number) => (a < b ? `${a}_${b}` : `${b}_${a}`);
    const seen = new Set<string>();
    const edges: [number, number][] = [];

    for (let i = 0; i < nodePositions.length; i++) {
      const distances = nodePositions
        .map((p, j) => ({ j, d: i === j ? Infinity : nodePositions[i].distanceToSquared(p) }))
        .sort((a, b) => a.d - b.d);
      for (const { j } of distances.slice(0, neighborLinks)) {
        const key = edgeKey(i, j);
        if (!seen.has(key)) {
          seen.add(key);
          edges.push([i, j]);
        }
      }
    }

    const longRangeCount = Math.round(nodePositions.length * longRangeRatio);
    for (let n = 0; n < longRangeCount; n++) {
      const i = Math.floor(Math.random() * nodePositions.length);
      const j = Math.floor(Math.random() * nodePositions.length);
      const key = edgeKey(i, j);
      if (i !== j && !seen.has(key)) {
        seen.add(key);
        edges.push([i, j]);
      }
    }

    const positions = new Float32Array(edges.length * 2 * 3);
    const progress = new Float32Array(edges.length * 2);
    const seed = new Float32Array(edges.length * 2);

    edges.forEach(([a, b], edgeIndex) => {
      const pa = nodePositions[a];
      const pb = nodePositions[b];
      const base = edgeIndex * 6;
      positions[base] = pa.x;
      positions[base + 1] = pa.y;
      positions[base + 2] = pa.z;
      positions[base + 3] = pb.x;
      positions[base + 4] = pb.y;
      positions[base + 5] = pb.z;

      const s = Math.random();
      progress[edgeIndex * 2] = 0;
      progress[edgeIndex * 2 + 1] = 1;
      seed[edgeIndex * 2] = s;
      seed[edgeIndex * 2 + 1] = s;
    });

    return { positions, progress, seed };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodePositions, neighborLinks, longRangeRatio]);

  const lineUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSpeed: { value: 0.3 + Math.random() * 0.15 },
      uIntensity: { value: intensity },
      uColor: { value: new THREE.Color(...color) },
      uBaseOpacity: { value: baseOpacity },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotateOnAxis(new THREE.Vector3(...rotationAxis).normalize(), rotationSpeed * delta);
    }
    if (lineMaterialRef.current) {
      lineUniforms.uTime.value = state.clock.elapsedTime;
      lineUniforms.uIntensity.value = THREE.MathUtils.lerp(lineUniforms.uIntensity.value, intensity, delta * 3);
      lineUniforms.uColor.value.setRGB(...color);
    }
  });

  const [r, g, b] = color;

  return (
    <group ref={groupRef} scale={radius} rotation={tilt}>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[edgeBuffers.positions, 3]}
            count={edgeBuffers.positions.length / 3}
            array={edgeBuffers.positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-aProgress"
            args={[edgeBuffers.progress, 1]}
            count={edgeBuffers.progress.length}
            array={edgeBuffers.progress}
            itemSize={1}
          />
          <bufferAttribute
            attach="attributes-aSeed"
            args={[edgeBuffers.seed, 1]}
            count={edgeBuffers.seed.length}
            array={edgeBuffers.seed}
            itemSize={1}
          />
        </bufferGeometry>
        <shaderMaterial
          ref={lineMaterialRef}
          vertexShader={synapseVertexShader}
          fragmentShader={synapseFragmentShader}
          uniforms={lineUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[nodeBuffer, 3]}
            count={nodePositions.length}
            array={nodeBuffer}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={nodeSize}
          color={new THREE.Color(r, g, b)}
          transparent
          opacity={0.8}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
