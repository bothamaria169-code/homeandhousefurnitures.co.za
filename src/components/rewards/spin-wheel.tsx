"use client";
import { m, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { lookupCoupon } from "@/lib/api";
import { dayKey } from "@/lib/utils";
import { useUi } from "@/store/ui";
import { useUser } from "@/store/user";

type Prize = { label: string; win: string } & ({ code: string } | { coins: number });
/** Eight equal slices, eight equal chances: what the wheel shows is what it does. */
const prizes: Prize[] = [
  { label: "R200", win: "a R200 coupon", code: "SPIN200" },
  { label: "20 coins", win: "20 coins", coins: 20 },
  { label: "15%", win: "15% off", code: "SPIN15" },
  { label: "50 coins", win: "50 coins", coins: 50 },
  { label: "R50", win: "a R50 coupon", code: "SPIN50" },
  { label: "100 coins", win: "100 coins", coins: 100 },
  { label: "Free ship", win: "free shipping", code: "SPINSHIP" },
  { label: "30 coins", win: "30 coins", coins: 30 },
];
const fills = ["#FF6A00", "#FFD166", "#FFF0E5", "#FFB37A"];
const SLICE = 360 / prizes.length;

function slicePath(i: number) {
  const pt = (deg: number) => `${100 + 96 * Math.sin((deg * Math.PI) / 180)} ${100 - 96 * Math.cos((deg * Math.PI) / 180)}`;
  return `M100 100L${pt(i * SLICE)}A96 96 0 0 1 ${pt((i + 1) * SLICE)}Z`;
}

export default function SpinWheelModal() {
  const { panel, close } = useUi();
  const { lastSpin, markSpun, addCoins, collect } = useUser();
  const reduced = useReducedMotion();
  const [angle, setAngle] = useState(0);
  const [result, setResult] = useState<Prize | null>(null);
  const [spinning, setSpinning] = useState(false);
  const spent = lastSpin === dayKey();

  // TODO(production): the server must pick the prize and record the spin.
  const spin = async () => {
    if (spent || spinning) return;
    const index = Math.floor(Math.random() * prizes.length);
    const prize = prizes[index];
    if (!prize) return;
    setSpinning(true);
    try {
      const coupon = "code" in prize ? await lookupCoupon(prize.code) : null;
      setAngle((a) => a - (a % 360) + 360 * 5 + (360 - (index + 0.5) * SLICE));
      // Save the prize now, so closing the window mid-spin never loses it.
      markSpun();
      if (coupon) collect(coupon);
      if ("coins" in prize) addCoins(prize.coins);
      window.setTimeout(() => { setResult(prize); setSpinning(false); }, reduced ? 100 : 4200);
    } catch (e) {
      setSpinning(false);
      toast.error(e instanceof Error ? e.message : "The wheel is stuck. Please try again.");
    }
  };

  return (
    <Modal open={panel === "wheel"} onClose={close} title="Spin the wheel" description="One free spin a day. Every slice has the same 1 in 8 chance.">
      <div className="relative mx-auto mt-4 aspect-square w-full max-w-[280px]">
        <div aria-hidden className="absolute -top-1 left-1/2 z-10 h-0 w-0 -translate-x-1/2 border-x-[12px] border-t-[22px] border-x-transparent border-t-danger-dark" />
        <m.svg viewBox="0 0 200 200" className="h-full w-full drop-shadow-lg" animate={{ rotate: angle }} initial={false} transition={{ duration: reduced ? 0 : 4, ease: [0.12, 0.8, 0.12, 1] }} role="img" aria-label={`Prize wheel: ${prizes.map((p) => p.label).join(", ")}`}>
          <circle cx="100" cy="100" r="100" fill="#222" />
          {prizes.map((p, i) => (
            <g key={p.label}>
              <path d={slicePath(i)} fill={fills[i % fills.length]} stroke="#fff" strokeWidth="1.5" />
              <text x="100" y="30" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#222" transform={`rotate(${(i + 0.5) * SLICE} 100 100)`}>{p.label}</text>
            </g>
          ))}
          <circle cx="100" cy="100" r="15" fill="#fff" stroke="#222" strokeWidth="4" />
        </m.svg>
      </div>
      <div aria-live="polite" className="mt-4 min-h-6 text-center font-bold">{result && !spinning ? `You won ${result.win}! It's in your account.` : null}</div>
      {result && !spinning
        ? <Button size="lg" className="mt-2 w-full" onClick={close}>Keep shopping</Button>
        : <Button size="lg" className="mt-2 w-full" disabled={spent || spinning} onClick={() => void spin()}>{spinning ? "Spinning…" : spent ? "Come back tomorrow for another spin" : "Spin now"}</Button>}
    </Modal>
  );
}
