import { describe, expect, it } from 'vitest';
import { createPlayer, keyboardInput, playerSprite, stepPlayer, stickInput } from './player';

describe('joystick movement matches screen direction', () => {
  for (const [name, x, y, yaw] of [
    ['right', 1, 0, Math.PI / 2], ['left', -1, 0, -Math.PI / 2],
    ['forward', 0, -1, Math.PI], ['backward', 0, 1, 0],
  ] as const) {
    it(`walks and faces ${name}`, () => {
      const state = createPlayer();
      const start = { ...state };
      const input = stickInput(x * 43, y * 43);
      for (let i = 0; i < 60; i++) stepPlayer(state, input, 1 / 60);
      expect(state.x - start.x).toBeCloseTo(x * 115);
      expect(state.y - start.y).toBeCloseTo(y * 115);
      expect(Math.cos(state.yaw - yaw)).toBeCloseTo(1);
    });
  }
  it('stops immediately when released', () => {
    const state = createPlayer();
    stepPlayer(state, stickInput(43, 0), .05);
    const position = { x: state.x, y: state.y };
    stepPlayer(state, stickInput(0, 0), .05);
    expect(state.speed).toBe(0);
    expect({ x: state.x, y: state.y }).toEqual(position);
  });
  it('does not walk faster diagonally', () => {
    const state = createPlayer();
    stepPlayer(state, stickInput(43, 43), .05);
    expect(state.speed).toBeCloseTo(115);
  });
  it('keyboard directions share the joystick axes', () => {
    expect(keyboardInput(new Set(['KeyW', 'KeyA']))).toEqual({ x: -1, y: -1 });
    expect(keyboardInput(new Set(['ArrowDown', 'ArrowRight']))).toEqual({ x: 1, y: 1 });
  });
  it('uses front, right, back and left views for matching headings', () => {
    const state = createPlayer();
    for (const [yaw, row] of [[0, 0], [Math.PI / 2, 2], [Math.PI, 4], [-Math.PI / 2, 6]]) {
      if (yaw === undefined || row === undefined) throw new Error('Missing direction');
      state.yaw = yaw;
      expect(playerSprite(state).row).toBe(row);
    }
  });
  it('advances walking poses only while moving', () => {
    const state = createPlayer();
    state.speed = 115;
    state.distance = 26;
    expect(playerSprite(state).column).toBe(2);
    state.speed = 0;
    expect(playerSprite(state).column).toBe(1);
  });
});