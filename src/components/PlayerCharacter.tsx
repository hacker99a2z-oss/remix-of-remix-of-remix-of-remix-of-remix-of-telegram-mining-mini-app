import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, useGLTF } from '@react-three/drei';
import { AnimationMixer, Box3, Vector3, Mesh, MeshStandardMaterial, SRGBColorSpace, type AnimationAction, type Group } from 'three';
import { SkeletonUtils } from 'three-stdlib';
import heroModel from '@/assets/models/cute-boy-hero.glb.asset.json';
import { createPlayer, keyboardInput, stepPlayer, VIEW_ELEVATION, type MoveInput } from '@/game/sim/player';

type Props = {
  input: RefObject<MoveInput>;
  follow: RefObject<((x: number, y: number) => void) | null>;
};
const SIZE = 160;
const FEET = 142;
const PIXELS = 34;

function WalkingModel({ input, follow, wrapper }: Props & { wrapper: RefObject<HTMLDivElement | null> }) {
  const root = useRef<Group>(null);
  const { scene, animations } = useGLTF(heroModel.url);
  const model = useMemo(() => SkeletonUtils.clone(scene), [scene]);
  const mixer = useMemo(() => new AnimationMixer(model), [model]);
  const actions = useMemo(() => {
    const idle = animations.find((clip) => /^idle$/i.test(clip.name));
    const walk = animations.find((clip) => /^walk$/i.test(clip.name));
    return { idle: idle ? mixer.clipAction(idle) : null, walk: walk ? mixer.clipAction(walk) : null };
  }, [animations, mixer]);
  const active = useRef<AnimationAction | null>(null);
  const player = useRef(createPlayer());
  const keys = useRef(new Set<string>());

  useLayoutEffect(() => {
    const box = new Box3().setFromObject(model);
    model.scale.setScalar(3.05 / Math.max(.001, box.max.y - box.min.y));
    box.setFromObject(model);
    const center = box.getCenter(new Vector3());
    model.position.set(-center.x, -box.min.y, -center.z);
    const palette = new Map([['Skin', '--hero-skin'], ['Shirt', '--hero-shirt'], ['Pants', '--hero-pants']]);
    const swatch = document.createElement('canvas');
    swatch.width = 1; swatch.height = 1;
    const paint = swatch.getContext('2d', { willReadFrequently: true });
    const tokens = getComputedStyle(document.documentElement);
    model.traverse((object) => {
      object.castShadow = true; object.receiveShadow = true;
      if (!(object instanceof Mesh)) return;
      const recolor = (material: MeshStandardMaterial) => {
        const copy = material.clone();
        const token = palette.get(material.name);
        if (token && paint) {
          paint.fillStyle = tokens.getPropertyValue(token).trim();
          paint.fillRect(0, 0, 1, 1);
          const pixel = paint.getImageData(0, 0, 1, 1).data;
          copy.color.setRGB((pixel[0] ?? 0) / 255, (pixel[1] ?? 0) / 255, (pixel[2] ?? 0) / 255, SRGBColorSpace);
        }
        return copy;
      };
      if (Array.isArray(object.material)) object.material = object.material.map((material) => material instanceof MeshStandardMaterial ? recolor(material) : material);
      else if (object.material instanceof MeshStandardMaterial) object.material = recolor(object.material);
    });
    return () => { mixer.stopAllAction(); mixer.uncacheRoot(model); };
  }, [mixer, model]);

  useEffect(() => {
    const codes = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
    const down = (event: KeyboardEvent) => { if (codes.has(event.code)) { event.preventDefault(); keys.current.add(event.code); } };
    const up = (event: KeyboardEvent) => { keys.current.delete(event.code); };
    const blur = () => { keys.current.clear(); input.current = { x: 0, y: 0 }; };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', blur); };
  }, [input]);

  useFrame((_, delta) => {
    const state = player.current;
    const keyboard = keyboardInput(keys.current);
    stepPlayer(state, { x: input.current.x + keyboard.x, y: input.current.y + keyboard.y }, delta);
    const moving = state.speed > .01;
    const next = moving ? actions.walk : actions.idle;
    if (next && next !== active.current) {
      active.current?.fadeOut(.12);
      next.reset().fadeIn(.12).play();
      active.current = next;
    }
    if (actions.walk) actions.walk.timeScale = state.speed / 100;
    mixer.update(Math.min(delta, .05));
    if (root.current) root.current.rotation.y = state.yaw;
    const element = wrapper.current;
    if (element) {
      element.style.transform = `translate3d(${state.x - SIZE / 2}px, ${state.y - FEET}px, 0)`;
      element.dataset['sceneReady'] = '1';
      element.dataset['moving'] = String(moving);
      if (import.meta.env.DEV) {
        element.dataset['playerX'] = state.x.toFixed(2);
        element.dataset['playerY'] = state.y.toFixed(2);
        element.dataset['playerYaw'] = state.yaw.toFixed(3);
        element.dataset['walkTime'] = (actions.walk?.time ?? 0).toFixed(3);
      }
    }
    if (moving) follow.current?.(state.x, state.y);
  });
  return <group ref={root}><primitive object={model} /></group>;
}

export function PlayerCharacter(props: Props) {
  const wrapper = useRef<HTMLDivElement>(null);
  return (
    <div ref={wrapper} className="player-character" aria-label="Boy hero character" data-testid="player-character">
      <Canvas
        orthographic shadows dpr={[1, 1.5]}
        camera={{ position: [0, Math.sin(VIEW_ELEVATION) * 12, Math.cos(VIEW_ELEVATION) * 12], left: -SIZE / 2 / PIXELS, right: SIZE / 2 / PIXELS, top: FEET / PIXELS, bottom: (FEET - SIZE) / PIXELS, near: .1, far: 40 }}
        gl={{ alpha: true, antialias: true }}
        onCreated={({ camera, gl }) => { camera.lookAt(0, 0, 0); gl.setClearAlpha(0); }}
      >
        <hemisphereLight intensity={1.8} />
        <directionalLight castShadow position={[-3, 8, 5]} intensity={2.4} shadow-mapSize={[512, 512]} />
        <Environment resolution={32}><Lightformer intensity={1.7} position={[0, 5, 2]} scale={[8, 8, 1]} /></Environment>
        <mesh rotation-x={-Math.PI / 2} position={[0, -.015, 0]} receiveShadow>
          <planeGeometry args={[3, 3]} /><shadowMaterial transparent opacity={.24} />
        </mesh>
        <Suspense fallback={null}><WalkingModel {...props} wrapper={wrapper} /></Suspense>
      </Canvas>
    </div>
  );
}

useGLTF.preload(heroModel.url);