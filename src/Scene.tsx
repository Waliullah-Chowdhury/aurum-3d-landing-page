import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, Lightformer, RoundedBox, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { SPACING, state } from "./store";

const damp = THREE.MathUtils.damp;

function Gold({ rough = 0.16 }: { rough?: number }) {
  return (
    <meshPhysicalMaterial
      color="#f0c25a"
      metalness={1}
      roughness={rough}
      clearcoat={1}
      clearcoatRoughness={0.05}
      envMapIntensity={1.6}
    />
  );
}

function Glossy({ color, rough = 0.25 }: { color: string; rough?: number }) {
  return <meshPhysicalMaterial color={color} roughness={rough} clearcoat={1} clearcoatRoughness={0.1} envMapIntensity={1} />;
}

/* ---------- Rig: camera + lights follow scroll ---------- */
function Rig() {
  const lights = useRef<THREE.Group>(null!);
  useFrame((s, dt) => {
    const targetY = -state.scroll * SPACING;
    const cam = s.camera;
    cam.position.y = damp(cam.position.y, targetY, 4, dt);
    cam.position.x = damp(cam.position.x, state.interactive ? state.px * 0.6 : 0, 3, dt);
    cam.lookAt(0, cam.position.y + (state.interactive ? state.py * 0.15 : 0), 0);
    lights.current.position.y = cam.position.y;
  });
  return (
    <group ref={lights}>
      <ambientLight intensity={0.7} />
      <pointLight position={[4, 4, 6]} intensity={90} color="#fff2d6" />
      <pointLight position={[-5, -1, 5]} intensity={60} color="#c9b6ff" />
      <pointLight position={[0, -4, 4]} intensity={30} color="#ffc6e8" />
    </group>
  );
}

/* ---------- Retro computer screen texture ---------- */
const MESSAGES = ["Hello There,\nVisitor 👋", "Welcome to\nAurum ✦", "Luxury,\ncrafted in 3D", "Let's build\nyour million 💎"];

function drawScreen(ctx: CanvasRenderingContext2D, msg: string, w: number, h: number) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#2a67ff");
  g.addColorStop(1, "#c4b0ff");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "rgba(255,255,255,.75)";
  [
    [90, 300, 90, 28],
    [160, 310, 110, 32],
    [420, 270, 100, 26],
    [360, 300, 120, 34],
  ].forEach(([x, y, rx, ry]) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  // window
  const wx = w * 0.16, wy = h * 0.17, ww = w * 0.68, wh = h * 0.56;
  ctx.shadowColor = "rgba(20,10,80,.35)";
  ctx.shadowBlur = 30;
  ctx.fillStyle = "#f6f7ff";
  ctx.beginPath();
  ctx.roundRect(wx, wy, ww, wh, 18);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#dde2f7";
  ctx.beginPath();
  ctx.roundRect(wx, wy, ww, 40, [18, 18, 0, 0]);
  ctx.fill();
  ["#ff6b6b", "#ffd166", "#5bd68a"].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(wx + 26 + i * 24, wy + 20, 7, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = "#14102e";
  ctx.font = "700 46px 'Playfair Display', Georgia, serif";
  ctx.textAlign = "center";
  msg.split("\n").forEach((line, i) => ctx.fillText(line, w / 2, wy + 105 + i * 58));
  // taskbar
  ctx.fillStyle = "rgba(255,255,255,.85)";
  ctx.fillRect(0, h - 44, w, 44);
  ["#e8c066", "#7b8cff", "#ff8fc6", "#5bd68a", "#14102e"].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.roundRect(24 + i * 44, h - 36, 28, 28, 7);
    ctx.fill();
  });
}

function useScreenTexture() {
  const { canvas, tex } = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 480;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return { canvas, tex };
  }, []);
  useEffect(() => {
    const ctx = canvas.getContext("2d")!;
    let i = 0;
    const draw = () => {
      drawScreen(ctx, MESSAGES[i % MESSAGES.length], canvas.width, canvas.height);
      tex.needsUpdate = true;
    };
    draw();
    const id = setInterval(() => {
      i++;
      draw();
    }, 3200);
    document.fonts?.ready.then(draw);
    return () => clearInterval(id);
  }, [canvas, tex]);
  return tex;
}

function Mug() {
  return (
    <group position={[-2.2, -0.98, 0.9]} rotation={[0, 0.5, 0]}>
      <mesh>
        <cylinderGeometry args={[0.4, 0.38, 0.85, 40]} />
        <Glossy color="#e8344a" rough={0.2} />
      </mesh>
      <mesh position={[0.46, 0, 0]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.22, 0.07, 16, 32]} />
        <Glossy color="#e8344a" rough={0.2} />
      </mesh>
      {[-0.14, 0.14].map((x) => (
        <group key={x} position={[x, 0.12, 0.37]}>
          <mesh>
            <sphereGeometry args={[0.1, 20, 20]} />
            <meshStandardMaterial color="white" />
          </mesh>
          <mesh position={[0, 0, 0.07]}>
            <sphereGeometry args={[0.045, 12, 12]} />
            <meshStandardMaterial color="#111" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Computer() {
  const tex = useScreenTexture();
  const g = useRef<THREE.Group>(null!);
  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    const ix = state.interactive ? state.px : 0;
    const iy = state.interactive ? state.py : 0;
    g.current.rotation.y = damp(g.current.rotation.y, Math.sin(t * 0.4) * 0.12 + ix * 0.45, 3, dt);
    g.current.rotation.x = damp(g.current.rotation.x, -iy * 0.12, 3, dt);
  });
  return (
    <group ref={g}>
      {/* pedestal */}
      <RoundedBox args={[6.4, 1, 4]} radius={0.18} smoothness={4} position={[0, -1.9, 0]}>
        <Glossy color="#eae6ff" rough={0.45} />
      </RoundedBox>
      <RoundedBox args={[6.5, 0.06, 4.1]} radius={0.03} position={[0, -1.4, 0]}>
        <Gold rough={0.25} />
      </RoundedBox>
      {/* base */}
      <RoundedBox args={[3, 0.4, 1.9]} radius={0.15} smoothness={4} position={[0, -1.18, 0]}>
        <Glossy color="#8aa4ff" />
      </RoundedBox>
      <mesh position={[0, -1.12, 0.96]}>
        <boxGeometry args={[1.8, 0.07, 0.04]} />
        <meshStandardMaterial color="#3a54c9" />
      </mesh>
      {/* back colored shapes */}
      <RoundedBox args={[3.8, 1.2, 0.7]} radius={0.3} smoothness={4} position={[0, -0.35, -0.9]} rotation={[0.1, 0, 0]}>
        <Glossy color="#b14fe0" />
      </RoundedBox>
      <RoundedBox args={[3.3, 0.9, 0.6]} radius={0.28} smoothness={4} position={[0.1, -0.2, -0.65]} rotation={[0.1, 0.15, 0.05]}>
        <Glossy color="#ff6fb5" />
      </RoundedBox>
      {/* neck */}
      <RoundedBox args={[1.4, 0.6, 1.1]} radius={0.15} position={[0, -0.82, -0.05]}>
        <Glossy color="#7a93f2" />
      </RoundedBox>
      {/* monitor */}
      <RoundedBox args={[2.9, 2.35, 1.5]} radius={0.32} smoothness={5} position={[0, 0.35, -0.05]}>
        <Glossy color="#9db5ff" rough={0.22} />
      </RoundedBox>
      <RoundedBox args={[2.5, 1.95, 0.12]} radius={0.12} smoothness={4} position={[0, 0.35, 0.72]}>
        <Glossy color="#e4eaff" rough={0.3} />
      </RoundedBox>
      <mesh position={[0, 0.35, 0.79]}>
        <planeGeometry args={[2.2, 1.65]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {/* gold knobs */}
      {[0.75, 0.2].map((y) => (
        <mesh key={y} position={[1.5, y, 0.1]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.1, 0.1, 0.12, 24]} />
          <Gold />
        </mesh>
      ))}
      {/* mug */}
      <Mug />
      {/* green orb */}
      <Float speed={2} floatIntensity={0.4}>
        <mesh position={[2.35, -1.05, 0.7]}>
          <sphereGeometry args={[0.35, 40, 40]} />
          <Glossy color="#38d49a" rough={0.12} />
        </mesh>
      </Float>
      {/* floating gold gem */}
      <Float speed={2.2} rotationIntensity={1} floatIntensity={1.2}>
        <mesh position={[-2.1, 1.4, 0.6]} scale={[0.5, 0.75, 0.5]}>
          <octahedronGeometry args={[0.7, 0]} />
          <Gold rough={0.08} />
        </mesh>
      </Float>
      <Float speed={1.8} rotationIntensity={1} floatIntensity={1}>
        <mesh position={[2.3, 1.1, 0.5]} scale={[0.4, 0.65, 0.4]}>
          <octahedronGeometry args={[0.7, 0]} />
          <Glossy color="#ff7ac8" rough={0.1} />
        </mesh>
      </Float>
      {/* sticky notes */}
      <Float speed={2} rotationIntensity={0.6} floatIntensity={1}>
        <mesh position={[-1.75, 0.95, 0.95]} rotation={[0.1, 0.2, 0.25]}>
          <boxGeometry args={[0.6, 0.6, 0.03]} />
          <meshStandardMaterial color="#c9f27a" roughness={0.6} />
        </mesh>
      </Float>
      <Float speed={1.6} rotationIntensity={0.6} floatIntensity={1}>
        <mesh position={[1.65, 0.1, 1]} rotation={[0.05, -0.2, -0.2]}>
          <boxGeometry args={[0.45, 0.5, 0.03]} />
          <meshStandardMaterial color="#ffe566" roughness={0.6} />
        </mesh>
      </Float>
    </group>
  );
}

/* ---------- Section 2: faceted gold diamond ---------- */
function Diamond() {
  const g = useRef<THREE.Group>(null!);
  const r1 = useRef<THREE.Mesh>(null!);
  const r2 = useRef<THREE.Mesh>(null!);
  useFrame((_, dt) => {
    g.current.rotation.y += dt * 0.5;
    r1.current.rotation.z += dt * 0.4;
    r2.current.rotation.x += dt * 0.3;
    g.current.rotation.x = damp(g.current.rotation.x, state.interactive ? -state.py * 0.4 : 0, 3, dt);
  });
  return (
    <Float speed={1.5} floatIntensity={1.2}>
      <group ref={g}>
        <mesh scale={[1, 1.35, 1]}>
          <octahedronGeometry args={[1.5, 0]} />
          <meshPhysicalMaterial color="#f0c25a" metalness={1} roughness={0.05} flatShading clearcoat={1} envMapIntensity={2} />
        </mesh>
        <mesh scale={[0.55, 0.75, 0.55]}>
          <octahedronGeometry args={[1.5, 0]} />
          <meshPhysicalMaterial color="#ffffff" metalness={0.2} roughness={0.02} flatShading envMapIntensity={2.5} />
        </mesh>
      </group>
      <mesh ref={r1} rotation={[1.2, 0, 0]}>
        <torusGeometry args={[2.6, 0.025, 16, 160]} />
        <Gold rough={0.1} />
      </mesh>
      <mesh ref={r2} rotation={[0, 0.6, 0]}>
        <torusGeometry args={[3.1, 0.018, 16, 160]} />
        <meshStandardMaterial color="#ffffff" metalness={1} roughness={0.1} />
      </mesh>
    </Float>
  );
}

/* ---------- Section 3: floating gold coins ---------- */
function Coin({ position, rot, speed, scale = 1 }: { position: [number, number, number]; rot: [number, number, number]; speed: number; scale?: number }) {
  const spin = useRef<THREE.Group>(null!);
  useFrame((_, dt) => {
    spin.current.rotation.y += dt * speed;
  });
  return (
    <Float speed={1.6} floatIntensity={1.4} rotationIntensity={0.3}>
      <group position={position} rotation={rot} scale={scale}>
        <group ref={spin}>
          <mesh>
            <cylinderGeometry args={[0.95, 0.95, 0.16, 72]} />
            <Gold rough={0.12} />
          </mesh>
          {[0.085, -0.085].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.72, 0.035, 16, 72]} />
              <Gold rough={0.2} />
            </mesh>
          ))}
          <mesh position={[0, 0.088, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.18, 0.34, 6]} />
            <meshStandardMaterial color="#b8862b" metalness={1} roughness={0.3} />
          </mesh>
        </group>
      </group>
    </Float>
  );
}

function Coins() {
  return (
    <group>
      <Coin position={[0, 0.2, 0]} rot={[1.0, 0, 0.3]} speed={0.9} scale={1.25} />
      <Coin position={[-1.7, 1.5, -0.6]} rot={[0.6, 0, -0.5]} speed={-1.1} scale={0.8} />
      <Coin position={[1.8, 1.0, -0.3]} rot={[1.3, 0, 0.6]} speed={1.3} scale={0.7} />
      <Coin position={[-1.4, -1.7, 0.4]} rot={[0.9, 0, 0.9]} speed={1.0} scale={0.85} />
      <Coin position={[1.6, -1.6, -0.4]} rot={[0.4, 0, -0.3]} speed={-0.8} scale={0.65} />
    </group>
  );
}

/* ---------- Section 4: torus knot + orbiting pearls ---------- */
function Knot() {
  const k = useRef<THREE.Mesh>(null!);
  const o = useRef<THREE.Group>(null!);
  useFrame((_, dt) => {
    k.current.rotation.x += dt * 0.25;
    k.current.rotation.y += dt * 0.35;
    o.current.rotation.y += dt * 0.6;
    o.current.rotation.z += dt * 0.1;
  });
  return (
    <Float speed={1.4} floatIntensity={1}>
      <mesh ref={k}>
        <torusKnotGeometry args={[1.2, 0.38, 220, 36, 2, 3]} />
        <Gold rough={0.1} />
      </mesh>
      <group ref={o}>
        {[
          { p: [2.7, 0, 0], c: "#ffffff", r: 0.2 },
          { p: [-2.2, 0.8, 1.2], c: "#ff7ac8", r: 0.16 },
          { p: [0.4, -1.4, -2.5], c: "#8aa4ff", r: 0.22 },
          { p: [-0.6, 2.2, 1.8], c: "#38d49a", r: 0.14 },
        ].map((s, i) => (
          <mesh key={i} position={s.p as [number, number, number]}>
            <sphereGeometry args={[s.r, 32, 32]} />
            <Glossy color={s.c} rough={0.08} />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

function World() {
  const { viewport } = useThree();
  const wide = viewport.width > 9;
  const sideX = wide ? viewport.width * 0.24 : 0;
  const s = wide ? 1 : Math.max(0.45, viewport.width / 7);
  const heroS = Math.min(0.85, viewport.width / 8);
  return (
    <>
      <group position={[0, -1.25, 0]} scale={heroS}>
        <Computer />
      </group>
      <group position={[sideX, -SPACING, wide ? 0 : -2]} scale={s * 0.95}>
        <Diamond />
      </group>
      <group position={[-sideX, -SPACING * 2, wide ? 0 : -2]} scale={s}>
        <Coins />
      </group>
      <group position={[sideX, -SPACING * 3, wide ? 0 : -2]} scale={s * 0.95}>
        <Knot />
      </group>
      <Sparkles count={180} scale={[16, SPACING * 4.5, 6]} position={[0, -SPACING * 1.6, 0]} size={4} speed={0.4} color="#ffe9a8" opacity={0.8} />
    </>
  );
}

export default function Scene() {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 11], fov: 35 }}
      gl={{ alpha: true, antialias: true }}
      style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 10 }}
    >
      <Rig />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={4} position={[0, 5, -5]} scale={[12, 4, 1]} color="#fff6e0" />
        <Lightformer form="rect" intensity={3} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 5, 1]} color="#a9c0ff" />
        <Lightformer form="rect" intensity={3} position={[6, 1, 2]} rotation-y={-Math.PI / 2} scale={[8, 5, 1]} color="#ffc6f0" />
        <Lightformer form="rect" intensity={2} position={[0, 6, 4]} rotation-x={Math.PI / 2} scale={[10, 6, 1]} color="#ffffff" />
        <Lightformer form="ring" intensity={3} position={[0, -2, 6]} scale={6} color="#ffffff" />
      </Environment>
      <World />
    </Canvas>
  );
}
