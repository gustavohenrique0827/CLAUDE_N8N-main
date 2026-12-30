import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard, Text } from "@react-three/drei";
import * as THREE from "three";
import { DIRECTORS } from "@jarvis/shared";
import type { N8nWorkflowSummary } from "@jarvis/shared";
import { useJarvisStore } from "../../state/store";
import { fibonacciSpherePoints } from "./sphereMath";

interface AgentConstellationProps {
  color: [number, number, number];
  radius?: number;
}

const INACTIVE_COLOR = new THREE.Color(0.5, 0.53, 0.58);
const ACTIVE_COLOR = new THREE.Color(0.36, 1.0, 0.69); // matches jarvis-green

interface AgentNodeProps {
  position: THREE.Vector3;
  label: string | null;
  active: boolean;
  isCurrent: boolean;
  isDirector: boolean;
  coreColor: THREE.Color;
}

/** One real n8n workflow: a node wired to the core by a synapse line, colored by its actual `active` flag. Directors (the 10-strong Diretoria Executiva) get a bigger node and a label; the other ~20+ workflows (Gerências, Robôs, produção) render as smaller unlabeled nodes so the sphere reads as one dense, real system instead of ten decorated names. */
function AgentNode({ position, label, active, isCurrent, isDirector, coreColor }: AgentNodeProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const color = isCurrent ? coreColor : active ? ACTIVE_COLOR : INACTIVE_COLOR;

  const linePositions = useMemo(
    () => new Float32Array([0, 0, 0, position.x, position.y, position.z]),
    [position]
  );

  useFrame((state) => {
    if (!meshRef.current) return;
    const pulse = isCurrent ? 1 + Math.sin(state.clock.elapsedTime * 3) * 0.25 : active ? 1 + Math.sin(state.clock.elapsedTime * 1.5) * 0.08 : 1;
    meshRef.current.scale.setScalar(pulse);
  });

  const baseSize = isDirector ? 0.034 : 0.02;
  const nodeSize = isCurrent ? baseSize * 1.6 : active ? baseSize * 1.2 : baseSize;

  return (
    <group>
      <line>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[linePositions, 3]} count={2} array={linePositions} itemSize={3} />
        </bufferGeometry>
        <lineBasicMaterial color={color} transparent opacity={active || isCurrent ? 0.32 : 0.08} />
      </line>

      <mesh ref={meshRef} position={position}>
        <icosahedronGeometry args={[nodeSize, 1]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>

      {label && (
        <Billboard position={position.clone().multiplyScalar(1.14)}>
          <Text
            fontSize={0.058}
            color={active || isCurrent ? "#ffffff" : "#8a8f98"}
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.004}
            outlineColor="#000000"
          >
            {label}
          </Text>
        </Billboard>
      )}
    </group>
  );
}

function shortLabel(workflowName: string): string | null {
  const name = workflowName.replace("[G-TECH AI OS] ", "");
  const director = DIRECTORS.find((d) => d.name === name);
  return director ? director.name.replace(" AI", "") : null;
}

function matchDirectorId(workflowName: string): string | null {
  const name = workflowName.replace("[G-TECH AI OS] ", "");
  return DIRECTORS.find((d) => d.name === name)?.id ?? null;
}

/**
 * Renders the REAL n8n agent roster — every workflow in the live dashboard snapshot,
 * not just the 10 directors — as a constellation around the core. Color and pulse
 * reflect the actual `active` flag, so if the system genuinely has 2 active workflows
 * out of ~32, the sphere shows exactly that: 2 lit nodes, the rest dim. This is
 * deliberately NOT decoration — it's the same data `AutomacoesPage` shows in its
 * "N ativos · M inativos" counter, so the sphere can never disagree with the dashboard.
 */
export function AgentConstellation({ color, radius = 1.4 }: AgentConstellationProps) {
  const groupRef = useRef<THREE.Group>(null);
  const snapshot = useJarvisStore((s) => s.dashboardSnapshot);
  const activeDirectorId = useJarvisStore((s) => s.activeDirectorId);

  const workflows: N8nWorkflowSummary[] = snapshot?.n8n.data?.workflows ?? [];
  const positions = useMemo(() => fibonacciSpherePoints(Math.max(workflows.length, 1)), [workflows.length]);
  const coreColor = useMemo(() => new THREE.Color(...color), [color]);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.02;
    }
  });

  if (workflows.length === 0) return null;

  return (
    <group ref={groupRef} scale={radius}>
      {workflows.map((workflow, i) => (
        <AgentNode
          key={workflow.id}
          position={positions[i]}
          label={shortLabel(workflow.name)}
          active={workflow.active}
          isCurrent={activeDirectorId !== null && matchDirectorId(workflow.name) === activeDirectorId}
          isDirector={shortLabel(workflow.name) !== null}
          coreColor={coreColor}
        />
      ))}
    </group>
  );
}
