"use client";
import { Download, Pause, Play, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Countdown } from "@/components/product/bits";
import { useShop } from "@/components/shop-context";
import { money } from "@/lib/utils";

interface InstallEvent extends Event { prompt: () => Promise<void> }

/** "Get the app" installs the site as a home-screen app (PWA). */
export function AppBanner() {
  const [show, setShow] = useState(false);
  const [install, setInstall] = useState<InstallEvent | null>(null);
  useEffect(() => {
    setShow(!localStorage.getItem("homeandhouse-app-banner") && !window.matchMedia("(display-mode: standalone)").matches);
    const on = (e: Event) => { e.preventDefault(); setInstall(e as InstallEvent); };
    window.addEventListener("beforeinstallprompt", on);
    return () => window.removeEventListener("beforeinstallprompt", on);
  }, []);
  if (!show) return null;
  return (
    <div className="bg-ink text-white">
      <div className="container flex items-center gap-2 text-xs">
        <Download size={16} aria-hidden />
        <p className="flex-1">Faster deals on your phone</p>
        <button type="button" className="min-h-11 rounded-full px-3 font-bold text-accent" onClick={() => install ? void install.prompt() : toast("Add the app", { description: "Open your browser menu and choose “Add to Home Screen”." })}>Download app</button>
        <button type="button" className="-mr-3 grid h-11 w-11 place-items-center" aria-label="Dismiss app banner" onClick={() => { localStorage.setItem("homeandhouse-app-banner", "1"); setShow(false); }}><X size={16} /></button>
      </div>
    </div>
  );
}

export function AnnouncementBar({ flashEndsAt }: { flashEndsAt: string | null }) {
  const { rules, rewards } = useShop();
  const [paused, setPaused] = useState(false);
  const group = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden}>
      {rules.freeThreshold !== null && <span className="px-6">🔥 FREE DELIVERY on orders {money(rules.freeThreshold)}+</span>}
      {flashEndsAt && <span className="flex items-center gap-1 px-6">⚡ Flash Sale ends in <Countdown endsAt={flashEndsAt} /></span>}
      <span className="px-6">🚚 We deliver, or you collect. Your choice</span>
      {rewards && <span className="px-6">🎁 Spin daily to win up to R200 off</span>}
      <span className="px-6">🏭 Home, office and industrial furniture</span>
    </div>
  );
  return (
    <div className="flex items-center bg-primary text-xs font-bold text-ink">
      <div className="flex-1 overflow-hidden"><div className="flex w-max animate-marquee py-2 hover:[animation-play-state:paused]" style={paused ? { animationPlayState: "paused" } : undefined}>{group(false)}{group(true)}{group(true)}{group(true)}</div></div>
      <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? "Play announcements" : "Pause announcements"} className="grid h-8 w-9 shrink-0 place-items-center">{paused ? <Play size={13} /> : <Pause size={13} />}</button>
    </div>
  );
}
