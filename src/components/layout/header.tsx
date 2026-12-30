"use client";
import { m } from "framer-motion";
import { ClipboardList, Coins, Heart, Home, LayoutGrid, ShoppingCart, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useShop } from "@/components/shop-context";
import { cn } from "@/lib/utils";
import { useCart } from "@/store/cart";
import { useHydrated } from "@/store/hooks";
import { useUi } from "@/store/ui";
import { useUser } from "@/store/user";
import { SearchBar } from "./search-bar";

export function Logo() {
  return <Link href="/" className="flex min-h-11 flex-col items-start justify-center py-1 font-display text-base font-extrabold leading-tight tracking-tight lg:text-lg" aria-label="Home & House Furnitures, home page"><span>Home &amp; House</span>{" "}<span className="rounded bg-primary px-1.5 text-sm leading-snug">Furnitures</span></Link>;
}
function CartCount() {
  const ready = useHydrated();
  const count = useCart((s) => s.lines.reduce((n, l) => n + l.qty, 0));
  if (!ready || !count) return null;
  // The key restarts the bounce whenever the count changes.
  return <m.span key={count} initial={{ scale: 1.7 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 12 }} className="absolute -right-2 -top-2 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-danger-dark px-1 text-2xs font-bold text-white">{count}</m.span>;
}

export function Header() {
  const ready = useHydrated();
  const { rewards, categories } = useShop();
  const coins = useUser((s) => s.coins);
  const open = useUi((s) => s.open);
  const action = "relative flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2 text-xs font-semibold hover:bg-black/5";
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="container grid grid-cols-[1fr_auto] items-center gap-x-3 pb-2 lg:grid-cols-[auto_1fr_auto] lg:gap-x-8 lg:py-2">
        <Logo />
        <div className="order-3 col-span-2 lg:order-none lg:col-span-1 lg:mx-auto lg:w-full lg:max-w-2xl"><SearchBar /></div>
        <div className="flex items-center">
          {rewards && <button type="button" className={cn(action, "text-primary-dark")} onClick={() => open("checkin")} aria-label={`${ready ? coins : 0} coins. Open daily check-in`}><Coins size={20} aria-hidden /><span className="tabular-nums">{ready ? coins.toLocaleString("en-US") : 0}</span></button>}
          <Link href="/wishlist" className={cn(action, "hidden lg:flex")}><Heart size={20} aria-hidden />Wishlist</Link>
          <Link href="/account" className={action} aria-label="Account"><User size={20} aria-hidden /><span className="hidden lg:inline">Account</span></Link>
          <button type="button" className={action} onClick={() => open("cart")} aria-label="Open cart"><span className="relative"><ShoppingCart size={21} aria-hidden /><CartCount /></span><span className="ml-1 hidden lg:inline">Cart</span></button>
        </div>
      </div>
      <nav aria-label="Categories" className="container hidden gap-1 pb-1 lg:flex">
        {rewards && <Link href="/shop?flash=1" className="rounded-full px-3 py-1.5 text-xs font-bold text-danger-dark hover:bg-danger-soft">⚡ Flash Sale</Link>}
        {categories.map((c) => <Link key={c.id} href={`/shop?category=${c.slug}`} className="rounded-full px-3 py-1.5 text-xs font-medium hover:bg-surface">{c.name}</Link>)}
        <Link href="/quote" className="ml-auto rounded-full bg-primary px-3 py-1.5 text-xs font-bold hover:brightness-95">Get a quote</Link>
        {rewards && <Link href="/coupons" className="rounded-full px-3 py-1.5 text-xs font-bold text-primary-dark hover:bg-primary-soft">Coupons</Link>}
      </nav>
    </header>
  );
}

/** Phone tab bar. Hidden where a page has its own sticky bottom bar. */
export function MobileNav() {
  const path = usePathname();
  const open = useUi((s) => s.open);
  if (["/product/", "/shop", "/checkout", "/cart"].some((p) => path.startsWith(p))) return null;
  const item = "flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-2xs font-medium";
  const link = (href: string, label: string, icon: JSX.Element) => <Link href={href} className={cn(item, path === href && "font-bold text-primary-dark")} aria-current={path === href ? "page" : undefined}>{icon}{label}</Link>;
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
      {link("/", "Home", <Home size={20} aria-hidden />)}
      {link("/shop", "Shop", <LayoutGrid size={20} aria-hidden />)}
      {link("/quote", "Quote", <ClipboardList size={20} aria-hidden />)}
      {link("/wishlist", "Saved", <Heart size={20} aria-hidden />)}
      <button type="button" className={item} onClick={() => open("cart")}><span className="relative"><ShoppingCart size={20} aria-hidden /><CartCount /></span>Cart</button>
    </nav>
  );
}
