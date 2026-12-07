/* eslint-disable react-hooks/immutability -- Three.js scene objects are intentionally mutable outside React. */
import { Component, useEffect, useRef } from "react";
import { createRoot, extend, useFrame, useThree } from "@react-three/fiber";
import {
  PMREMGenerator, Group, Mesh, AmbientLight, DirectionalLight, PointLight,
  BoxGeometry, IcosahedronGeometry, CylinderGeometry, RingGeometry,
  MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
// Register only this scene's elements so unused Three.js classes can be removed.
extend({
  Group, Mesh, AmbientLight, DirectionalLight, PointLight,
  RoundedBoxGeometry, BoxGeometry, IcosahedronGeometry, CylinderGeometry,
  RingGeometry, MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial,
});

// Six hinged glass fins open around a luminous core. No external model or texture.
function GlassFin({ index }) {
  const hinge = useRef();
  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    const target = -0.65 + Math.sin(t * 0.45 + index * 0.5) * 0.22;
    hinge.current.rotation.z +=
      (target - hinge.current.rotation.z) * Math.min(delta * 3, 1);
  });
  return (
    <group rotation={[0, (index * Math.PI) / 3, 0]}>
      <group position={[0.62, -0.55, 0]} rotation={[0, 0, -0.65]} ref={hinge}>
        <mesh position={[0.3, 0.6, 0]} rotation={[0, 0, -0.18]}>
          <roundedBoxGeometry args={[0.16, 1.9, 0.7, 2, 0.07]} />
          <meshPhysicalMaterial
            color={index % 2 ? "#ff9d89" : "#66edee"}
            metalness={0.25}
            roughness={0.13}
            transmission={0.65}
            thickness={0.7}
            ior={1.45}
            clearcoat={1}
            envMapIntensity={1.3}
          />
        </mesh>
        <mesh position={[0.41, 0.6, 0.35]} rotation={[0, 0, -0.18]}>
          <boxGeometry args={[0.025, 1.75, 0.025]} />
          <meshStandardMaterial
            color={index % 2 ? "#ff957e" : "#6bf7f1"}
            emissive={index % 2 ? "#ff765d" : "#22bfc9"}
            emissiveIntensity={1.5}
          />
        </mesh>
      </group>
    </group>
  );
}

function Sculpture() {
  const assembly = useRef();
  const core = useRef();
  const { gl, scene } = useThree();
  useEffect(() => {
    const generator = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = generator.fromScene(room, 0.04);
    scene.environment = target.texture;
    room.dispose();
    generator.dispose();
    return () => {
      scene.environment = null;
      target.dispose();
    };
  }, [gl, scene]);
  useFrame((state, delta) => {
    const step = Math.min(delta, 0.05);
    assembly.current.rotation.y += step * 0.13;
    assembly.current.rotation.x +=
      (state.pointer.y * 0.12 - assembly.current.rotation.x) * step * 2;
    assembly.current.position.y =
      Math.sin(state.clock.elapsedTime * 0.55) * 0.12;
    core.current.rotation.y -= step * 0.3;
    core.current.rotation.z += step * 0.12;
  });
  return (
    <group rotation={[0.15, 0, -0.22]}>
      <group ref={assembly}>
        {Array.from({ length: 6 }, (_, index) => (
          <GlassFin key={index} index={index} />
        ))}
        <mesh ref={core}>
          <icosahedronGeometry args={[0.85, 0]} />
          <meshPhysicalMaterial
            color="#7ae9e8"
            metalness={0.72}
            roughness={0.18}
            clearcoat={1}
            emissive="#064557"
            emissiveIntensity={0.6}
          />
        </mesh>
        <mesh position={[0, -1.1, 0]}>
          <cylinderGeometry args={[0.65, 0.76, 0.15, 48]} />
          <meshStandardMaterial
            color="#143b58"
            metalness={0.9}
            roughness={0.22}
          />
        </mesh>
      </group>
      <mesh position={[0, -1.95, 0]}>
        <cylinderGeometry args={[1.15, 1.25, 0.16, 64]} />
        <meshPhysicalMaterial
          color="#16415c"
          metalness={0.7}
          roughness={0.27}
          clearcoat={1}
        />
      </mesh>
      <mesh position={[0, -1.86, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.04, 1.07, 64]} />
        <meshBasicMaterial color="#45dee0" />
      </mesh>
    </group>
  );
}

function ContextRecovery({ onUnavailable }) {
  const { gl } = useThree();
  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event) => {
      event.preventDefault();
      onUnavailable();
    };
    canvas.addEventListener("webglcontextlost", lost);
    return () => canvas.removeEventListener("webglcontextlost", lost);
  }, [gl, onUnavailable]);
  return null;
}

class SceneErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onUnavailable(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function HeroScene({ onUnavailable }) {
  const container = useRef();
  const canvas = useRef();
  useEffect(() => {
    const element = container.current;
    const root = createRoot(canvas.current);
    let disposed = false;
    let state;
    let intersecting = true;
    const update = () => state?.setFrameloop(intersecting && !document.hidden ? "always" : "never");
    const resize = () => {
      const bounds = element.getBoundingClientRect();
      state?.setSize(bounds.width, bounds.height, bounds.top, bounds.left);
      state?.setDpr(Math.min(window.devicePixelRatio || 1, 1.5));
    };
    // The sculpture only tracks the pointer; it needs no mesh raycasting.
    const pointer = (event) => {
      const bounds = element.getBoundingClientRect();
      state?.pointer.set(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
      );
    };
    const bounds = element.getBoundingClientRect();
    root.configure({
      frameloop: "never",
      dpr: [1, 1.5],
      size: { width: bounds.width, height: bounds.height, top: bounds.top, left: bounds.left },
      camera: { position: [0, 1.2, 7.8], fov: 40 },
      gl: { antialias: true, alpha: true, powerPreference: "low-power" },
      onCreated: (created) => { state = created; resize(); update(); },
    }).then(() => {
      if (disposed) return;
      root.render(
        <SceneErrorBoundary onUnavailable={onUnavailable}>
          <ambientLight intensity={0.7} />
          <directionalLight position={[3, 5, 4]} intensity={3} color="#d1ffff" />
          <pointLight position={[-3, 1, 2]} intensity={35} color="#ff9a81" />
          <pointLight position={[2, -1, 3]} intensity={25} color="#47e8ef" />
          <Sculpture />
          <ContextRecovery onUnavailable={onUnavailable} />
        </SceneErrorBoundary>,
      );
    }).catch(() => { if (!disposed) onUnavailable(); });
    const observer = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting;
      update();
    });
    observer.observe(element);
    const sizes = new ResizeObserver(resize);
    sizes.observe(element);
    element.addEventListener("pointermove", pointer, { passive: true });
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", update);
    return () => {
      disposed = true;
      observer.disconnect();
      sizes.disconnect();
      element.removeEventListener("pointermove", pointer);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", update);
      root.unmount();
    };
  }, [onUnavailable]);
  return (
    <div ref={container} className="scene-canvas" aria-hidden="true">
      <canvas ref={canvas} style={{ display: "block", width: "100%", height: "100%" }} />
    </div>
  );
}
