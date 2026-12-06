import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import glass from "@/assets/clear-water-pipes.png.asset.json";

export function waterStateFromDrag(on: boolean, deltaY: number) {
  if (deltaY < -6) return true;
  if (deltaY > 6) return false;
  return !on;
}

export function WaterPumpControl() {
  const [on, setOn] = useState(false);
  const startY = useRef<number | null>(null);
  return (
    <div className="water-pump-overlay" data-testid="water-pump" data-water-on={on}>
      <img src={glass.url} width={541} height={430} alt="" draggable={false} className="water-glass-image" />
      <svg viewBox="400 280 541 430" className="water-pipe-motion" aria-hidden="true">
        {on && <g data-testid="water-flow">
          {[
            "M510 674 L506 558 Q503 526 536 521",
            "M568 494 L553 350 Q550 304 487 304 L467 304",
          ].map((d) => <g key={d}>
            <path d={d} className="water-pipe-fill" />
            <path d={d} className="water-pipe-current" />
            <path d={d} className="water-pipe-bubbles" />
          </g>)}
        </g>}
      </svg>
      <div className="water-controller-plate" aria-hidden="true">
        <span className={on ? "water-on active" : "water-on"}>ON</span>
        <div className="water-controller-slot" />
        <span className={!on ? "water-off active" : "water-off"}>OFF</span>
      </div>
      <Button
        variant="ghost"
        className="water-controller-button"
        data-map-control
        data-testid="water-lever"
        aria-label={on ? "Water ON — turn off" : "Water OFF — turn on"}
        aria-pressed={on}
        onPointerDown={(e) => { startY.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerUp={(e) => {
          const y = startY.current;
          startY.current = null;
          if (y === null) return;
          setOn((value) => waterStateFromDrag(value, e.clientY - y));
        }}
        onPointerCancel={() => { startY.current = null; }}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp") { e.preventDefault(); setOn(true); }
          if (e.key === "ArrowDown") { e.preventDefault(); setOn(false); }
        }}
        onClick={(e) => { if (e.detail === 0) setOn((value) => !value); }}
      >
        <span className="water-lever-stem" />
        <span className="water-lever-knob" />
        <span className="water-lever-pivot" />
      </Button>
    </div>
  );
}