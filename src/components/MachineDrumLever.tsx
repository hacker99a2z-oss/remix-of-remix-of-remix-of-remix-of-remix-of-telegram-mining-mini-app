import { useRef, useState } from "react";
import { MachineGear } from "./MachineGear";

// World px of the machine in the map image.
const PIVOT = { x: 350, y: 428 };
const PLATE = { left: 321, top: 358, width: 58, height: 66 };

export function MachineDrumLever() {
  const [on, setOn] = useState(false);
  const startX = useRef<number | null>(null);

  return (
    <>
      <MachineGear on={on} />

      <div
        className="absolute rounded-md border-2 border-[#5b4a1e] bg-[linear-gradient(180deg,#e9b93a,#c98d1c)] shadow-[inset_0_2px_3px_rgba(255,255,255,.4),inset_0_-3px_4px_rgba(0,0,0,.3)]"
        style={PLATE}
        aria-hidden="true"
      >
        <div className="absolute left-1/2 top-[8px] h-[44px] w-[40px] -translate-x-1/2 rounded-t-full bg-[#3a3d42] shadow-[inset_0_2px_4px_rgba(0,0,0,.7)]" />
        <span className={`absolute left-[2px] top-[2px] text-[8px] font-extrabold ${on ? "text-red-900/50" : "text-red-600 drop-shadow-[0_0_3px_#f00]"}`}>OFF</span>
        <span className={`absolute right-[3px] top-[2px] text-[8px] font-extrabold ${on ? "text-green-400 drop-shadow-[0_0_3px_#0f0]" : "text-green-900/50"}`}>ON</span>
      </div>

      <button
        type="button"
        aria-label={on ? "Mining ON — turn off" : "Mining OFF — turn on"}
        aria-pressed={on}
        data-testid="machine-lever"
        className="absolute cursor-pointer touch-none"
        style={{ left: PIVOT.x - 24, top: PIVOT.y - 62, width: 48, height: 70 }}
        onPointerDown={(e) => { startX.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerUp={(e) => {
          const s = startX.current; startX.current = null;
          if (s === null) return;
          const dx = e.clientX - s;
          if (dx > 6) setOn(true);
          else if (dx < -6) setOn(false);
          else setOn((v) => !v);
        }}
      >
        <span
          className="absolute left-1/2 bottom-[8px] block h-[52px] w-[14px] origin-bottom transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-50%) rotate(${on ? 35 : -35}deg)` }}
        >
          <span className="absolute bottom-0 left-1/2 h-[40px] w-[5px] -translate-x-1/2 rounded-full bg-[linear-gradient(90deg,#666,#eee,#777)]" />
          <span className="absolute top-0 left-1/2 h-[16px] w-[16px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_35%_30%,#ff9a9a,#e01010_45%,#7a0000)] shadow-[0_2px_3px_rgba(0,0,0,.5)]" />
        </span>
        <span className="absolute bottom-[3px] left-1/2 h-[10px] w-[22px] -translate-x-1/2 rounded-full bg-[radial-gradient(#ddd,#666)]" />
      </button>
    </>
  );
}
