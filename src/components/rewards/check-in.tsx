"use client";
import { Check, Coins, Gift } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { lookupCoupon } from "@/lib/api";
import { cn, dayKey } from "@/lib/utils";
import { useUi } from "@/store/ui";
import { STREAK_COINS, useUser } from "@/store/user";

export default function CheckInModal() {
  const { panel, close, open } = useUi();
  const { streak, lastCheckIn, checkIn, coins, collect } = useUser();
  const now = new Date();
  const today = dayKey(now);
  const yesterday = dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  const done = lastCheckIn === today;
  // A missed day resets the streak; a finished week starts over.
  const claimed = done ? streak : lastCheckIn === yesterday ? streak % 7 : 0;

  const claim = async () => {
    const r = checkIn();
    if (!r) return;
    toast.success(`+${r.coins} coins! Day ${r.day} claimed.`);
    if (r.day === 7) {
      try {
        collect(await lookupCoupon("STREAK7"));
        toast.success("7-day streak! We added a R150 coupon to your account.");
      } catch {
        toast.error("Your coins are safe, but the streak coupon didn't load. Enter STREAK7 in your cart to use it.");
      }
    }
  };

  return (
    <Modal open={panel === "checkin"} onClose={close} title="Daily check-in" description="Come back each day for more coins. Miss a day and the streak restarts.">
      <p className="mt-3 flex items-center gap-1.5 font-semibold"><Coins size={18} className="text-primary-dark" aria-hidden />{coins.toLocaleString("en-US")} coins</p>
      <ol className="mt-3 grid grid-cols-4 gap-2">
        {STREAK_COINS.map((n, i) => {
          const got = i < claimed;
          const isNext = !done && i === claimed;
          return (
            <li key={i} className={cn("flex flex-col items-center gap-1 rounded-xl border-2 border-transparent bg-surface py-3 text-xs", got && "bg-success-soft text-success", isNext && "border-primary bg-primary-soft", i === 6 && "col-span-2")}>
              <span className="font-semibold">Day {i + 1}</span>
              {got ? <Check size={20} aria-label="Claimed" /> : i === 6 ? <Gift size={20} aria-hidden /> : <Coins size={20} aria-hidden />}
              <span className="font-bold">+{n}{i === 6 && " and R150 off"}</span>
            </li>
          );
        })}
      </ol>
      <Button size="lg" className="mt-4 w-full" disabled={done} onClick={() => void claim()}>{done ? "Claimed. See you tomorrow!" : `Claim ${STREAK_COINS[claimed] ?? 10} coins`}</Button>
      <Button variant="ghost" className="mt-1 w-full" onClick={() => open("wheel")}>Spin the wheel too</Button>
    </Modal>
  );
}
