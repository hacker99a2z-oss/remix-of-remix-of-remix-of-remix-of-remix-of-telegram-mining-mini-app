export type MoveInput = { x: number; y: number };
export type PlayerState = { x: number; y: number; yaw: number; speed: number; distance: number };
export const WALK_SPEED = 115;
export const TURN_RESPONSE = 18;
export const STICK_RADIUS = 43;
export const VIEW_ELEVATION = Math.PI / 5;
export const PLAYER_START = { x: 218, y: 560 };

export function stickInput(dx: number, dy: number): MoveInput {
  const length = Math.hypot(dx, dy);
  if (length < 4) return { x: 0, y: 0 };
  const scale = Math.max(STICK_RADIUS, length);
  return { x: dx / scale, y: dy / scale };
}

export function keyboardInput(keys: ReadonlySet<string>): MoveInput {
  return {
    x: Number(keys.has('ArrowRight') || keys.has('KeyD')) - Number(keys.has('ArrowLeft') || keys.has('KeyA')),
    y: Number(keys.has('ArrowDown') || keys.has('KeyS')) - Number(keys.has('ArrowUp') || keys.has('KeyW')),
  };
}

export function createPlayer(): PlayerState {
  return { ...PLAYER_START, yaw: 0, speed: 0, distance: 0 };
}

export function playerSprite(state: PlayerState) {
  const angle = Math.atan2(Math.sin(state.yaw), Math.cos(state.yaw) * Math.sin(VIEW_ELEVATION));
  const row = ((Math.round(angle / (Math.PI / 4)) % 8) + 8) % 8;
  return { row, column: state.speed > .01 ? Math.floor(state.distance / 13) % 4 : 1 };
}

export function stepPlayer(state: PlayerState, input: MoveInput, delta: number) {
  const dt = Math.min(Math.max(delta, 0), .05);
  const magnitude = Math.hypot(input.x, input.y);
  if (magnitude < .001) { state.speed = 0; return; }
  const scale = Math.max(1, magnitude);
  const dx = input.x / scale * WALK_SPEED * dt;
  const dy = input.y / scale * WALK_SPEED * dt;
  const oldX = state.x;
  const oldY = state.y;
  state.x = Math.max(38, Math.min(903, state.x + dx));
  state.y = Math.max(115, Math.min(1633, state.y + dy));
  const distance = Math.hypot(state.x - oldX, state.y - oldY);
  state.distance += distance;
  state.speed = dt > 0 ? distance / dt : 0;
  const target = Math.atan2(input.x, input.y / Math.sin(VIEW_ELEVATION));
  const difference = Math.atan2(Math.sin(target - state.yaw), Math.cos(target - state.yaw));
  state.yaw += difference * (1 - Math.exp(-TURN_RESPONSE * dt));
}