import React, { useRef, useEffect, useMemo, useCallback } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Cloth } from "./Cloth";
import { VAPORWAVE } from "@/styles/vaporwavePalette";

/**
 * ClothMesh Component
 * Renders the cloth simulation with the screenshot texture
 */
function ClothMesh({ screenshot, onComplete, onFirstFrame }) {
  const meshRef = useRef();
  const startTimeRef = useRef(null);
  const unpinTriggeredRef = useRef(false);
  const firstFrameRenderedRef = useRef(false);
  const completedRef = useRef(false);

  // Physics parameters
  const gravity = useMemo(() => ({ x: 0, y: -5, z: 0 }), []); // Gentle gravity for slow, graceful fall
  const wind = useMemo(() => ({ x: 0.8, y: -0.5, z: 1.5 }), []); // Reduced horizontal wind

  // Create cloth simulation with proper frustum calculations
  const { cloth, visibleHeight } = useMemo(() => {
    const aspectRatio = window.innerWidth / window.innerHeight;

    // Calculate the visible height at z=0 for a given FOV and camera distance
    // visible_height = 2 * tan(fov/2) * distance
    const fov = 65; // degrees
    const distance = 8; // camera z position
    const fovRadians = (fov * Math.PI) / 180;
    const visibleHeight = 2 * Math.tan(fovRadians / 2) * distance;
    const visibleWidth = visibleHeight * aspectRatio;

    // Create cloth to exactly match the visible area
    // Increased segments from 40x30 to 60x45 for more detailed folding
    const clothInstance = new Cloth(visibleWidth, visibleHeight, 60, 45);

    return { cloth: clothInstance, visibleHeight };
  }, []);

  // Fixed safety timeout - animation will complete based on position detection
  // This is just a fallback in case something goes wrong
  const maxTimeout = 10; // seconds

  // Create texture from screenshot
  const texture = useMemo(() => {
    if (!screenshot) {
      return null;
    }

    const tex = new THREE.CanvasTexture(screenshot);
    tex.needsUpdate = true;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    // The screenshot is sRGB; without this three treats it as linear and the
    // cloth renders visibly brighter than the desktop it replaces
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [screenshot]);

  // Dispose GPU resources on unmount rather than relying on context teardown
  useEffect(() => {
    return () => {
      if (texture) texture.dispose();
    };
  }, [texture]);

  // Create geometry
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();

    // Set indices for triangles
    geo.setIndex(new THREE.BufferAttribute(cloth.getIndices(), 1));

    // Set UVs for texture mapping
    geo.setAttribute("uv", new THREE.BufferAttribute(cloth.getUVs(), 2));

    // The position attribute wraps the cloth's persistent array - the sim
    // writes into it in place, so per-frame updates only flag needsUpdate
    geo.setAttribute(
      "position",
      new THREE.BufferAttribute(cloth.getPositions(), 3)
    );

    geo.computeVertexNormals();

    return geo;
  }, [cloth]);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // Signal first frame has rendered
    if (!firstFrameRenderedRef.current) {
      firstFrameRenderedRef.current = true;
      if (onFirstFrame) {
        onFirstFrame();
      }
    }

    const currentTime = state.clock.getElapsedTime();

    // Start unpinning after a brief delay
    if (!startTimeRef.current) {
      startTimeRef.current = currentTime;
    }

    const elapsed = currentTime - startTimeRef.current;

    // Trigger unpinning after 0.3 seconds
    if (elapsed > 0.3 && !unpinTriggeredRef.current) {
      cloth.startUnpinning();
      unpinTriggeredRef.current = true;
    }

    // Update cloth physics
    cloth.update(delta, gravity, wind);

    // Write positions into the persistent attribute array and re-upload
    const positions = cloth.getPositions();
    meshRef.current.geometry.attributes.position.needsUpdate = true;
    meshRef.current.geometry.computeVertexNormals();

    // Check if animation is complete using position-based detection
    // Find the lowest Y position in the cloth (every 3rd element is Y coordinate)
    let lowestY = Infinity;
    for (let i = 1; i < positions.length; i += 3) {
      if (positions[i] < lowestY) {
        lowestY = positions[i];
      }
    }

    // Animation completes when cloth is fully off screen OR safety timeout exceeded
    // Add larger buffer below visible area to ensure cloth is completely gone
    // Need to account for cloth falling significantly below the bottom of viewport
    const isOffScreen = lowestY < -visibleHeight * 1.5;
    const safetyTimeoutExceeded = elapsed > maxTimeout;

    if (
      (isOffScreen || safetyTimeoutExceeded) &&
      elapsed > 0.8 &&
      onComplete &&
      !completedRef.current
    ) {
      completedRef.current = true;
      onComplete();
    }
  });

  return (
    <group>
      {/* Front: the desktop screenshot. Lighting is calibrated so a flat,
          camera-facing cloth shows the texture at ~1.0x - the first frame is
          indistinguishable from the live desktop */}
      <mesh ref={meshRef} geometry={geometry}>
        <meshStandardMaterial
          map={texture}
          side={THREE.FrontSide}
          roughness={0.9}
          metalness={0.0}
          // Ensure material is visible even without texture
          color={texture ? 0xffffff : 0xff0000}
        />
      </mesh>
      {/* Back: a tinted fabric reverse, so folds that flip toward the camera
          read as cloth instead of a mirrored desktop */}
      <mesh geometry={geometry}>
        <meshStandardMaterial
          side={THREE.BackSide}
          color={VAPORWAVE.FABRIC_BACKING}
          roughness={0.95}
          metalness={0.0}
        />
      </mesh>
    </group>
  );
}

/**
 * FabricShutdown Component
 * Main component that renders the fabric shutdown animation
 */
export default function FabricShutdown({ screenshot, onComplete, onReady }) {
  // Calculate camera settings
  const cameraSettings = useMemo(() => {
    const fov = 65;
    const distance = 8;
    const aspectRatio = window.innerWidth / window.innerHeight;

    return {
      position: [0, 0, distance],
      fov,
      aspect: aspectRatio,
    };
  }, []);

  const handleFirstFrame = useCallback(() => {
    if (onReady) {
      onReady();
    }
  }, [onReady]);

  useEffect(() => {
    // Prevent scrolling during animation
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  if (!screenshot) {
    return null;
  }

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 10000,
        background: "transparent",
        pointerEvents: "none",
      }}
    >
      {/* `flat` disables tone mapping so the screenshot's colors pass through
          untouched - required for a seamless handoff from the live desktop */}
      <Canvas
        flat
        camera={cameraSettings}
        gl={{
          alpha: true,
          antialias: true,
        }}
      >
        {/* Lighting calibrated to sum to 1.0 on a flat, camera-facing cloth:
            the first frame matches the desktop exactly, and shading only
            appears once folds tilt away from the head-on directional */}
        <ambientLight intensity={0.55} />
        <directionalLight position={[0, 0, 10]} intensity={0.45} />

        {/* Cloth */}
        <ClothMesh
          screenshot={screenshot}
          onComplete={onComplete}
          onFirstFrame={handleFirstFrame}
        />
      </Canvas>
    </div>
  );
}
