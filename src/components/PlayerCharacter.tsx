import { useEffect, useRef, type RefObject } from 'react';
import heroWalk from '@/assets/red-hoodie-boy-walk.png.asset.json';
import { createPlayer, keyboardInput, playerSprite, stepPlayer, type MoveInput } from '@/game/sim/player';

type Props = {
  input: RefObject<MoveInput>;
  follow: RefObject<((x: number, y: number) => void) | null>;
};
const SIZE = 160;
const FEET = 142;
const CELL = 192;

export function PlayerCharacter({ input, follow }: Props) {
  const wrapper = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = wrapper.current;
    const surface = canvas.current;
    if (!element || !surface) return;
    const context = surface.getContext('2d');
    if (!context) return;
    const image = new Image();
    const state = createPlayer();
    const keys = new Set<string>();
    const codes = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
    let raf = 0;
    let last = 0;
    let lastSprite = '';
    let disposed = false;
    const down = (event: KeyboardEvent) => { if (codes.has(event.code)) { event.preventDefault(); keys.add(event.code); } };
    const up = (event: KeyboardEvent) => { keys.delete(event.code); };
    const blur = () => { keys.clear(); input.current = { x: 0, y: 0 }; };
    const frame = (now: number) => {
      if (disposed) return;
      const dt = last ? (now - last) / 1000 : 0;
      last = now;
      const keyboard = keyboardInput(keys);
      stepPlayer(state, { x: input.current.x + keyboard.x, y: input.current.y + keyboard.y }, dt);
      const sprite = playerSprite(state);
      const spriteKey = `${sprite.row}:${sprite.column}`;
      if (spriteKey !== lastSprite) {
        context.clearRect(0, 0, SIZE * 2, SIZE * 2);
        context.drawImage(image, sprite.column * CELL, sprite.row * CELL, CELL, CELL, 0, 0, SIZE * 2, SIZE * 2);
        lastSprite = spriteKey;
      }
      element.style.transform = `translate3d(${state.x - SIZE / 2}px, ${state.y - FEET}px, 0)`;
      element.dataset['sceneReady'] = '1';
      element.dataset['moving'] = String(state.speed > .01);
      if (import.meta.env.DEV) {
        element.dataset['playerX'] = state.x.toFixed(2);
        element.dataset['playerY'] = state.y.toFixed(2);
        element.dataset['playerYaw'] = state.yaw.toFixed(3);
        element.dataset['walkTime'] = (state.distance / 100).toFixed(3);
        element.dataset['spriteRow'] = String(sprite.row);
        element.dataset['spriteFrame'] = String(sprite.column);
      }
      if (state.speed > .01) follow.current?.(state.x, state.y);
      raf = requestAnimationFrame(frame);
    };
    image.onload = () => { if (!disposed) raf = requestAnimationFrame(frame); };
    image.src = heroWalk.url;
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      image.onload = null;
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, [input, follow]);
  return (
    <div ref={wrapper} className="player-character" aria-label="Red hoodie boy character" data-testid="player-character">
      <span className="player-foot-shadow" aria-hidden="true" />
      <canvas ref={canvas} width={SIZE * 2} height={SIZE * 2} aria-hidden="true" />
    </div>
  );
}
