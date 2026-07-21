import React, { useRef, useState, useEffect, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, RoundedBox, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// ─── Palette ─────────────────────────────────────────────────────────────────
// Warmer, desaturated travertine/limestone tones (not the flat cool gray)
const COLOR_STONE = '#B5A88C';  // warm mid-tone travertine/limestone (darkened to avoid washed-out near-white)
const COLOR_WALL  = '#BDB09A';  // slightly cooler wall backing
const COLOR_GOLD  = '#C8A96A';  // champagne gold (unchanged)

// ─── Shared scroll progress ref (no re-renders) ───────────────────────────────
const scrollProgressRef = { value: 0 };

// ─── Procedural Noise Helpers ─────────────────────────────────────────────────
// Value noise with smooth interpolation — pure math, no external deps

function pseudoRandom(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function smoothNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  // Smoothstep to avoid blocky artefacts
  const ux = fx * fx * (3.0 - 2.0 * fx);
  const uy = fy * fy * (3.0 - 2.0 * fy);
  const v00 = pseudoRandom(ix,     iy);
  const v10 = pseudoRandom(ix + 1, iy);
  const v01 = pseudoRandom(ix,     iy + 1);
  const v11 = pseudoRandom(ix + 1, iy + 1);
  return v00 + (v10 - v00) * ux + (v01 - v00) * uy + (v00 - v10 - v01 + v11) * ux * uy;
}

/** Fractional Brownian Motion — layered octaves for natural-looking noise */
function fbm(x: number, y: number, octaves: number): number {
  let value = 0;
  let amp   = 0.5;
  let freq  = 1.0;
  for (let i = 0; i < octaves; i++) {
    value += amp * smoothNoise(x * freq, y * freq);
    amp   *= 0.5;
    freq  *= 2.0;
  }
  return value;
}

/**
 * Roughness map — grayscale values represent surface polish variation.
 * center: base roughness (e.g. 0.70), spread: ±variation (e.g. 0.12).
 * Mimics travertine where some patches polish smoother than others.
 */
function buildRoughnessTexture(size: number, center: number, spread: number): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      const nx = (col / size) * 5.0;
      const ny = (row / size) * 5.0;
      const n  = fbm(nx, ny, 4);
      // Wider contrast: map [0,1] noise through a sharper remapping before clamping
      const raw = center + (n - 0.5) * 2.0 * spread;
      // Apply mild S-curve contrast boost so patches are clearly distinct
      const r  = Math.max(0, Math.min(1, raw));
      const v  = Math.round(r * 255);
      const i  = (row * size + col) * 4;
      data[i] = v; data[i + 1] = v; data[i + 2] = v; data[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);  // increased from 2×2 → 3×3 for more visible variation density
  tex.needsUpdate = true;
  return tex;
}

/**
 * Normal map — computed from height-field gradient of the fbm noise.
 * Simulates the micro-surface irregularity of cut limestone/travertine.
 * bumpScale: amplifies the perceived depth (0.3–0.5 = subtle stone texture).
 */
function buildNormalMapTexture(size: number, bumpScale: number): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  const eps  = 1.0 / size;
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      const nx = (col / size) * 4.0;
      const ny = (row / size) * 4.0;
      // Sample height field at ±1 pixel in each direction
      const hL = fbm(nx - eps * 4, ny, 3);
      const hR = fbm(nx + eps * 4, ny, 3);
      const hD = fbm(nx, ny - eps * 4, 3);
      const hU = fbm(nx, ny + eps * 4, 3);
      // Gradient → surface normal in tangent space
      let nnx = -(hR - hL) * bumpScale;
      let nny = -(hU - hD) * bumpScale;
      let nnz = 1.0;
      const len = Math.sqrt(nnx * nnx + nny * nny + nnz * nnz);
      nnx /= len; nny /= len; nnz /= len;
      // Pack into [0,255] per channel (normal map convention)
      const i = (row * size + col) * 4;
      data[i]     = Math.round((nnx * 0.5 + 0.5) * 255);
      data[i + 1] = Math.round((nny * 0.5 + 0.5) * 255);
      data[i + 2] = Math.round((nnz * 0.5 + 0.5) * 255);
      data[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);  // increased from 2×2 → 3×3 so bumps are visible at camera distance
  tex.needsUpdate = true;
  return tex;
}

// ─── Warm Procedural Environment ──────────────────────────────────────────────
/**
 * Builds a simple equirectangular gradient env map entirely from a canvas —
 * zero network requests, palette-matched cream/stone warmth.
 * Gives PBR materials soft ambient IBL so they read as real rendered objects.
 */
function WarmEnvironment() {
  const { scene, gl } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();

    // Paint a warm-cream gradient that matches the site palette
    const canvas   = document.createElement('canvas');
    canvas.width   = 256;
    canvas.height  = 128;
    const ctx      = canvas.getContext('2d')!;
    const gradient = ctx.createLinearGradient(0, 0, 0, 128);
    gradient.addColorStop(0.0, '#EDE4D8');  // warm cream top (matches --color-cream)
    gradient.addColorStop(0.4, '#E5DDD0');  // soft mid tone
    gradient.addColorStop(1.0, '#D8CEC4');  // muted cool base
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 128);

    const eqTex     = new THREE.CanvasTexture(canvas);
    eqTex.mapping   = THREE.EquirectangularReflectionMapping;
    const envMap    = pmrem.fromEquirectangular(eqTex).texture;

    scene.environment = envMap;

    return () => {
      scene.environment = null;
      envMap.dispose();
      eqTex.dispose();
      pmrem.dispose();
    };
  }, [scene, gl]);

  return null;
}

// ─── Architecture Fragment ─────────────────────────────────────────────────────
/**
 * Composition reads as a specific architectural element:
 *   - Main column/pilaster (clear vertical anchor, left of center)
 *   - Plinth base (grounds the column, reads as base block)
 *   - Lintel/beam (crosses the column top, slightly tilted for fragmented feel)
 *   - Wall plane (offset behind, wider — the wall face the column stands against)
 *   - Gold accent strip + trim (inset metal detail, not just a gold-coloured box)
 *
 * All rotation/animation logic is IDENTICAL to the original — only geometry
 * and materials changed.
 */
function ArchFragment({ isDragging }: { isDragging: React.MutableRefObject<boolean> }) {
  const groupRef            = useRef<THREE.Group>(null!);
  const baseRotation        = useRef(0);
  const currentScrollOffset = useRef(0);
  const currentXTilt        = useRef(0);

  // Build procedural materials once — stable across re-renders
  const mats = useMemo(() => {
    // Stone: 128×128 for sharper detail, bigger bumpScale (7.0) + wider spread (0.30)
    // so surface irregularity is clearly visible at the camera's ~4.5 unit distance
    const stoneRoughTex  = buildRoughnessTexture(128, 0.68, 0.30);
    const stoneNormalTex = buildNormalMapTexture(128, 7.0);

    // Wall: also bumped up — matte + more contrast so it reads as a different material
    const wallRoughTex   = buildRoughnessTexture(128, 0.84, 0.22);
    const wallNormalTex  = buildNormalMapTexture(128, 5.5);

    const stoneMat = new THREE.MeshStandardMaterial({
      color:        COLOR_STONE,
      roughness:    0.68,    // center value — roughnessMap adds ±0.30 spread
      metalness:    0.04,
      roughnessMap: stoneRoughTex,
      normalMap:    stoneNormalTex,
      normalScale:  new THREE.Vector2(1.0, 1.0),  // increased 0.4 → 1.0 for visible surface relief
    });

    const wallMat = new THREE.MeshStandardMaterial({
      color:        COLOR_WALL,
      roughness:    0.84,
      metalness:    0.02,
      roughnessMap: wallRoughTex,
      normalMap:    wallNormalTex,
      normalScale:  new THREE.Vector2(0.7, 0.7),  // increased 0.3 → 0.7
    });

    // Gold: high metalness + low roughness → reads as polished gilt metal inlay
    const goldMat = new THREE.MeshStandardMaterial({
      color:     COLOR_GOLD,
      roughness: 0.18,   // polished, so it clearly contrasts with stone
      metalness: 0.75,   // reads as a different material, not just gold paint
    });

    return { stoneMat, wallMat, goldMat, stoneRoughTex, stoneNormalTex, wallRoughTex, wallNormalTex };
  }, []);

  // Proper WebGL resource disposal on unmount
  useEffect(() => {
    const { stoneMat, wallMat, goldMat, stoneRoughTex, stoneNormalTex, wallRoughTex, wallNormalTex } = mats;
    return () => {
      stoneRoughTex.dispose();  stoneNormalTex.dispose();
      wallRoughTex.dispose();   wallNormalTex.dispose();
      stoneMat.dispose();       wallMat.dispose();       goldMat.dispose();
    };
  }, [mats]);

  // ── Animation loop — UNCHANGED from original ────────────────────────────────
  useFrame((_state, delta) => {
    if (!groupRef.current) return;

    // Continuous Y auto-rotation — full turn every ~20 s
    const rotationSpeed = (Math.PI * 2) / 20;
    if (!isDragging.current) {
      baseRotation.current += delta * rotationSpeed;
    }

    // Scroll-linked Y tilt: up to 18° extra as user scrolls through section
    const scrollTarget = scrollProgressRef.value * (18 * Math.PI / 180);
    currentScrollOffset.current += (scrollTarget - currentScrollOffset.current) * Math.min(1, delta * 3);
    groupRef.current.rotation.y = baseRotation.current + currentScrollOffset.current;

    // Subtle forward X tilt as user scrolls (max ~4°)
    const xTarget = scrollProgressRef.value * (4 * Math.PI / 180);
    currentXTilt.current += (xTarget - currentXTilt.current) * Math.min(1, delta * 2);
    groupRef.current.rotation.x = currentXTilt.current;
  });

  const { stoneMat, wallMat, goldMat } = mats;

  return (
    <group ref={groupRef} position={[0, 0, 0]}>

      {/* Wall plane — offset further back, wider, reads as the wall face */}
      <RoundedBox
        args={[2.1, 1.3, 0.06]}
        radius={0.015}
        smoothness={3}
        position={[0.1, 0.05, -0.6]}
        rotation={[0.02, -0.08, 0.01]}
        castShadow
        receiveShadow
      >
        <primitive object={wallMat} attach="material" />
      </RoundedBox>

      {/* Main column / pilaster — clear vertical anchor, left of center */}
      {/* 0.042 rad ≈ 2.4° Z tilt → deliberately "fragmented", not toy-block */}
      <RoundedBox
        args={[0.18, 2.70, 0.18]}
        radius={0.025}
        smoothness={4}
        position={[-0.52, 0.1, 0]}
        rotation={[0, 0, 0.042]}
        castShadow
        receiveShadow
      >
        <primitive object={stoneMat} attach="material" />
      </RoundedBox>

      {/* Plinth base — structurally grounds the column (was missing, it was why
          the piece read as random sticks rather than an architectural element) */}
      <RoundedBox
        args={[0.38, 0.13, 0.28]}
        radius={0.018}
        smoothness={3}
        position={[-0.52, -1.285, 0.02]}
        rotation={[-0.022, 0.05, 0.012]}
        castShadow
        receiveShadow
      >
        <primitive object={stoneMat} attach="material" />
      </RoundedBox>

      {/* Lintel / beam — clearly crosses the column top; slight tilt implies ruin */}
      {/* -0.018 rad ≈ -1° on Z: intentionally non-level, like a dislodged lintel */}
      <RoundedBox
        args={[0.92, 0.13, 0.17]}
        radius={0.02}
        smoothness={3}
        position={[-0.16, 1.12, 0.03]}
        rotation={[0.022, 0.055, -0.018]}
        castShadow
        receiveShadow
      >
        <primitive object={stoneMat} attach="material" />
      </RoundedBox>

      {/* Gold accent strip — vertical inset edge detail; high metalness reads as
          gilt metal inlay, not just a yellow-painted box */}
      <RoundedBox
        args={[0.03, 2.68, 0.03]}
        radius={0.008}
        smoothness={3}
        position={[0.44, 0.2, -0.1]}
        rotation={[0.01, -0.05, 0.02]}
        castShadow
      >
        <primitive object={goldMat} attach="material" />
      </RoundedBox>

      {/* Gold horizontal trim — inset strip at lintel level */}
      <RoundedBox
        args={[0.9, 0.022, 0.022]}
        radius={0.006}
        smoothness={3}
        position={[-0.1, 1.09, 0.09]}
        rotation={[0, 0.055, 0]}
      >
        <primitive object={goldMat} attach="material" />
      </RoundedBox>

    </group>
  );
}

// ─── OrbitControls — UNCHANGED ────────────────────────────────────────────────
function DampedOrbitControls({ isDragging }: { isDragging: React.MutableRefObject<boolean> }) {
  const { gl } = useThree();

  useEffect(() => {
    const canvas = gl.domElement;
    const onDown = () => { isDragging.current = true; };
    const onUp   = () => { setTimeout(() => { isDragging.current = false; }, 800); };
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup',   onUp);
    return () => {
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup',   onUp);
    };
  }, [gl, isDragging]);

  return (
    <OrbitControls
      enableZoom={false}
      enablePan={false}
      enableDamping
      dampingFactor={0.05}
      minPolarAngle={Math.PI / 3}
      maxPolarAngle={(2 * Math.PI) / 3}
    />
  );
}

// ─── Scene ────────────────────────────────────────────────────────────────────
function Scene({ isDragging }: { isDragging: React.MutableRefObject<boolean> }) {
  return (
    <>
      {/*
        Lighting rebalance: now that materials have IBL from WarmEnvironment
        + proper roughness/normal detail, reduce raw light intensity so it
        doesn't overexpose the beveled edges or wash out the normal map detail.
      */}

      {/* Warm directional sunlight — reduced 2.2 → 1.6 (env fills the gap) */}
      <directionalLight
        position={[3, 4, 2]}
        intensity={1.6}
        color="#FFF3E0"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={0.1}
        shadow-camera-far={15}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
      />

      {/* Ambient fill — reduced 0.9 → 0.52, env IBL replaces the lost fill */}
      <ambientLight intensity={0.52} color="#EDE4D8" />

      {/* Secondary rim from opposite side — unchanged */}
      <directionalLight position={[-2, 1, -3]} intensity={0.5} color="#D4C8BC" />

      {/* Procedural env map — gives PBR surfaces soft ambient reflections.
          Stone picks up subtle variation; gold picks up clear metallic sheen.
          Pure canvas gradient, no network request, palette-matched. */}
      <WarmEnvironment />

      {/* Contact shadow — soft oval below the fragment so it reads as
          grounded in space rather than floating on a void */}
      <ContactShadows
        position={[0, -1.38, 0]}
        opacity={0.32}
        scale={3.5}
        blur={2.8}
        far={3}
        resolution={256}
        color="#17130F"
      />

      <ArchFragment isDragging={isDragging} />
      <DampedOrbitControls isDragging={isDragging} />
    </>
  );
}

// ─── CraftSection ─────────────────────────────────────────────────────────────
export const CraftSection: React.FC = () => {
  const sectionRef    = useRef<HTMLDivElement>(null);
  const textRef       = useRef<HTMLDivElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const isDragging    = useRef(false);

  // "demand" pauses the render loop; "always" runs it
  const [frameloop, setFrameloop] = useState<'demand' | 'always'>('demand');

  // ── IntersectionObserver: toggle GPU render + scroll tracking — UNCHANGED ──
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      (entries) => {
        setFrameloop(entries[0].isIntersecting ? 'always' : 'demand');
      },
      { threshold: 0.1 }
    );
    observer.observe(section);

    const onScroll = () => {
      const rect       = section.getBoundingClientRect();
      const totalTravel = window.innerHeight + section.clientHeight;
      const traveled    = window.innerHeight - rect.top;
      scrollProgressRef.value = Math.max(0, Math.min(1, traveled / totalTravel));
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // ── GSAP text + canvas reveal — UNCHANGED ────────────────────────────────
  useEffect(() => {
    const section    = sectionRef.current;
    const text       = textRef.current;
    const canvasWrap = canvasWrapRef.current;
    if (!section || !text || !canvasWrap) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        text.querySelectorAll('.craft-reveal'),
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 1.2,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: { trigger: section, start: 'top 75%' },
        }
      );
      gsap.fromTo(
        canvasWrap,
        { opacity: 0, x: 40 },
        {
          opacity: 1,
          x: 0,
          duration: 1.4,
          ease: 'power3.out',
          scrollTrigger: { trigger: section, start: 'top 75%' },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="craft"
      className="relative py-24 md:py-36 px-6 md:px-12 bg-cream text-ink overflow-hidden"
    >
      {/* Subtle grain overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'repeat',
          backgroundSize: '200px 200px',
        }}
      />

      <div className="max-w-7xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-16 md:mb-20">
          <span className="craft-reveal text-xs uppercase tracking-[0.3em] text-bronze font-medium block mb-3">
            Built by Hand
          </span>
          <h2 className="craft-reveal text-4xl md:text-5xl font-light tracking-[0.15em] uppercase font-sans">
            The Art of Building
          </h2>
          <div className="craft-reveal w-12 h-[1px] bg-gold mx-auto mt-6" />
        </div>

        {/* Two-column: text left, canvas right */}
        <div className="flex flex-col-reverse md:flex-row items-center gap-12 md:gap-16 lg:gap-24">

          {/* Left: descriptive copy */}
          <div ref={textRef} className="flex-1 max-w-lg">
            <p className="craft-reveal text-muted-brown text-sm md:text-base font-light leading-[1.9] tracking-wide mb-6">
              Every facade is a conversation between weight and light. Our craftspeople work
              with centuries-old stone-cutting traditions, guiding each element into precisely
              the right angle — so that when the sun moves, the building breathes with it.
            </p>
            <p className="craft-reveal text-muted-brown text-sm md:text-base font-light leading-[1.9] tracking-wide mb-8">
              We begin with geological precision: selecting travertine and limestone from the
              same quarry face so grain patterns align across entire elevations. The result is
              a monolithic continuity that no rendered surface can replicate.
            </p>

            {/* Stats row */}
            <div className="craft-reveal grid grid-cols-3 gap-6 border-t border-stone/30 pt-8">
              {[
                { figure: '47', unit: 'yrs', label: 'Stone craft heritage' },
                { figure: '0.3', unit: 'mm',  label: 'Joint tolerance' },
                { figure: '100', unit: '%',   label: 'Hand-finished' },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="font-serif italic text-2xl md:text-3xl text-ink font-light">
                    {stat.figure}
                    <span className="text-sm text-gold ml-0.5 not-italic font-sans tracking-wide">
                      {stat.unit}
                    </span>
                  </div>
                  <div className="text-[10px] uppercase tracking-[0.18em] text-muted-brown mt-1 leading-tight">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Interaction hint */}
            <div className="craft-reveal flex items-center gap-3 mt-10">
              <div className="h-[1px] w-8 bg-gold flex-shrink-0" />
              <span className="text-[11px] uppercase tracking-[0.2em] text-gold font-medium">
                Drag to explore · Scroll to reveal
              </span>
            </div>
          </div>

          {/* Right: 3D canvas */}
          <div
            ref={canvasWrapRef}
            className="flex-1 w-full"
            style={{ height: 'clamp(420px, 55vw, 580px)', maxWidth: '580px' }}
          >
            <div
              className="relative w-full h-full"
              style={{
                border:     '1px solid rgba(200,169,106,0.2)',
                borderRadius: '2px',
                boxShadow:  '0 32px 80px rgba(23,19,15,0.12), 0 8px 24px rgba(23,19,15,0.06)',
              }}
            >
              <Canvas
                frameloop={frameloop}
                camera={{ position: [0, 0.5, 4.5], fov: 40, near: 0.1, far: 50 }}
                gl={{ antialias: true, alpha: true, powerPreference: 'default' }}
                style={{ background: '#FFF8EE', borderRadius: '2px' }}
                shadows={THREE.PCFShadowMap}
              >
                <Scene isDragging={isDragging} />
              </Canvas>

              {/* Gold corner accents */}
              {['top-3 left-3 border-t border-l', 'top-3 right-3 border-t border-r', 'bottom-3 left-3 border-b border-l', 'bottom-3 right-3 border-b border-r'].map((pos) => (
                <div
                  key={pos}
                  aria-hidden="true"
                  className={`pointer-events-none absolute w-4 h-4 ${pos}`}
                  style={{ borderColor: 'rgba(200,169,106,0.5)' }}
                />
              ))}

              {/* Caption bar at bottom */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 right-0 px-4 py-2 flex items-center justify-between"
                style={{
                  background: 'linear-gradient(to top, rgba(255,248,238,0.9) 0%, transparent 100%)',
                }}
              >
                <span className="text-[10px] uppercase tracking-[0.2em] text-gold opacity-70">
                  Architectural Fragment — I
                </span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-muted-brown opacity-50">
                  3D Preview
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
