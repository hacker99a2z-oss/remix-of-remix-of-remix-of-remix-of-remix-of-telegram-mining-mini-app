import { useEffect, useRef } from "react";
import { MachineDrumLever } from "./MachineDrumLever";
import { WaterPumpControl } from "./WaterPumpControl";
import { PlayerCharacter } from "./PlayerCharacter";
import { PlayerJoystick } from "./PlayerJoystick";
import type { MoveInput } from "@/game/sim/player";
import mapImage from "@/assets/mining_pond_map.png.asset.json";

// Map world size in px; the screen shows a part of it and the player drags to see more.
const WORLD_WIDTH = 941;
const WORLD_HEIGHT = 1671;
const FRICTION = 0.92;

export function GameMap() {
  const viewRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const playerInput = useRef<MoveInput>({ x: 0, y: 0 });
  const followRef = useRef<((x: number, y: number) => void) | null>(null);

  useEffect(() => {
    const view = viewRef.current;
    const world = worldRef.current;
    if (!view || !world) return;

    const pos = { x: 0, y: 0 };
    const vel = { x: 0, y: 0 };
    let dragging = false;
    let last = { x: 0, y: 0, t: 0 };
    let raf = 0;

    const clamp = () => {
      const minX = Math.min(0, view.clientWidth - WORLD_WIDTH);
      const minY = Math.min(0, view.clientHeight - WORLD_HEIGHT);
      pos.x = Math.max(minX, Math.min(0, pos.x));
      pos.y = Math.max(minY, Math.min(0, pos.y));
    };
    const apply = () => {
      clamp();
      world.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
    };

    const glide = () => {
      if (dragging) return;
      vel.x *= FRICTION;
      vel.y *= FRICTION;
      pos.x += vel.x;
      pos.y += vel.y;
      apply();
      if (Math.abs(vel.x) > 0.2 || Math.abs(vel.y) > 0.2) raf = requestAnimationFrame(glide);
    };

    const down = (e: PointerEvent) => {
      // Taps on map controls (buttons) must reach them, not start a drag.
      if (e.target instanceof Element && e.target.closest("button, [data-map-control]")) return;
      dragging = true;
      cancelAnimationFrame(raf);
      vel.x = 0;
      vel.y = 0;
      last = { x: e.clientX, y: e.clientY, t: performance.now() };
      view.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - last.x;
      const dy = e.clientY - last.y;
      const now = performance.now();
      const dt = Math.max(1, now - last.t);
      pos.x += dx;
      pos.y += dy;
      vel.x = (dx / dt) * 16;
      vel.y = (dy / dt) * 16;
      last = { x: e.clientX, y: e.clientY, t: now };
      apply();
    };
    const up = () => {
      if (!dragging) return;
      dragging = false;
      raf = requestAnimationFrame(glide);
    };

    followRef.current = (x, y) => {
      if (dragging) return;
      const marginX = Math.min(120, view.clientWidth / 3);
      const marginY = Math.min(160, view.clientHeight / 3);
      const screenX = x + pos.x;
      const screenY = y + pos.y;
      if (screenX < marginX) pos.x += marginX - screenX;
      else if (screenX > view.clientWidth - marginX) pos.x -= screenX - (view.clientWidth - marginX);
      if (screenY < marginY) pos.y += marginY - screenY;
      else if (screenY > view.clientHeight - marginY) pos.y -= screenY - (view.clientHeight - marginY);
      cancelAnimationFrame(raf);
      vel.x = 0;
      vel.y = 0;
      apply();
    };

    apply();
    view.addEventListener("pointerdown", down);
    view.addEventListener("pointermove", move);
    view.addEventListener("pointerup", up);
    view.addEventListener("pointercancel", up);
    window.addEventListener("resize", apply);
    return () => {
      followRef.current = null;
      cancelAnimationFrame(raf);
      view.removeEventListener("pointerdown", down);
      view.removeEventListener("pointermove", move);
      view.removeEventListener("pointerup", up);
      view.removeEventListener("pointercancel", up);
      window.removeEventListener("resize", apply);
    };
  }, []);

  return (
    <div
      ref={viewRef}
      data-testid="game-map"
      className="fixed inset-0 cursor-grab touch-none overflow-hidden select-none active:cursor-grabbing"
    >
      <div
        ref={worldRef}
        className="absolute top-0 left-0 will-change-transform"
        style={{ width: WORLD_WIDTH, height: WORLD_HEIGHT }}
      >
        <img
          src={mapImage.url}
          alt="Gold mine, machine, water pump and pond map"
          draggable={false}
          fetchPriority="high"
          className="pointer-events-none absolute top-0 left-0"
          width={WORLD_WIDTH}
          height={WORLD_HEIGHT}
        />
        <MachineDrumLever />
        <WaterPumpControl />
        <PlayerCharacter input={playerInput} follow={followRef} />
      </div>
      <PlayerJoystick input={playerInput} />
    </div>
  );
}
