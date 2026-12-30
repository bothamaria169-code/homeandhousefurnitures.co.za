"use client";
import { Coins, Heart, MapPin, Package, TicketPercent } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { SavedGrid } from "@/components/product/products-by-id";
import { CouponCard } from "@/components/rewards/coupon-card";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Card, EmptyState, PageTitle, Skeleton } from "@/components/ui/misc";
import { getJson, lookupCoupon } from "@/lib/api";
import { COINS_COUPON_CODE, COINS_PER_COUPON, RAND_PER_COIN } from "@/lib/site";
import { browserSupabase } from "@/lib/supabase/client";
import type { Order } from "@/lib/types";
import { cn, isEmail } from "@/lib/utils";
import { useShop } from "@/components/shop-context";
import { useHydrated } from "@/store/hooks";
import { useUi } from "@/store/ui";
import { usableCoupons, useUser } from "@/store/user";
import { OrderCard } from "./order-view";

const tabs = [["orders", "Orders"], ["coupons", "Coupons"], ["coins", "Coins"], ["wishlist", "Wishlist"], ["addresses", "Addresses"], ["profile", "Profile"]] as const;

/** Copies the Supabase session into the store. Does nothing in demo mode. */
function useSession() {
  const setProfile = useUser((s) => s.setProfile);
  useEffect(() => {
    void browserSupabase()?.auth.getUser().then(({ data }) => {
      const name: unknown = data.user?.user_metadata.full_name;
      setProfile(data.user?.email ? { email: data.user.email, name: typeof name === "string" ? name : "" } : null);
    });
  }, [setProfile]);
}

function Orders() {
  const local = useUser((s) => s.orders);
  const [remote, setRemote] = useState<Order[]>([]);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { getJson<{ orders: Order[] }>("/api/orders").then((d) => setRemote(d.orders)).catch((e: unknown) => setError(e instanceof Error ? e.message : "Could not load orders.")); }, []);
  // The server copy wins, because it has the real status.
  const orders = [...remote, ...local.filter((l) => !remote.some((r) => r.order_number === l.order_number))].sort((a, b) => b.created_at.localeCompare(a.created_at));
  return (
    <div className="space-y-3">
      {error && <p role="alert" className="rounded-xl bg-danger-soft p-3 text-danger-dark">{error}</p>}
      {orders.length ? orders.map((o) => <OrderCard key={o.order_number} order={o} />) : <EmptyState icon={<Package />} title="No orders yet" body="Your first haul will show up here with live tracking." cta="Shop deals" href="/shop" />}
    </div>
  );
}
function CoinsTab() {
  const { coins, addCoins, collect, coupons, usedCodes } = useUser();
  const open = useUi((s) => s.open);
  const [busy, setBusy] = useState(false);
  const holding = usableCoupons({ coupons, usedCodes }).some((c) => c.code === COINS_COUPON_CODE);
  const redeem = async () => {
    setBusy(true);
    try { const c = await lookupCoupon(COINS_COUPON_CODE); collect(c); addCoins(-COINS_PER_COUPON); toast.success("Swapped! Your R100 coupon is ready."); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not redeem your coins."); }
    finally { setBusy(false); }
  };
  return (
    <Card className="space-y-4">
      <p className="flex items-center gap-3"><Coins size={36} className="text-primary-dark" aria-hidden /><span><span className="price block text-4xl">{coins.toLocaleString("en-US")}</span>coins</span></p>
      <div className="h-2 overflow-hidden rounded-full bg-line" aria-hidden><div className="h-full bg-primary" style={{ width: `${Math.min(100, (coins / COINS_PER_COUPON) * 100)}%` }} /></div>
      <p className="text-ink-muted">{COINS_PER_COUPON} coins = a R100 coupon. Earn 1 coin per R{RAND_PER_COIN} you spend, plus daily check-ins and spins.{holding && " Use the coin coupon you already have before swapping more."}</p>
      <div className="flex flex-wrap gap-2"><Button disabled={coins < COINS_PER_COUPON || busy || holding} onClick={() => void redeem()}>Swap for R100 off</Button><Button variant="outline" onClick={() => open("checkin")}>Daily check-in</Button><Button variant="outline" onClick={() => open("wheel")}>Spin the wheel</Button></div>
    </Card>
  );
}
function Coupons() {
  const { coupons, usedCodes } = useUser();
  const list = usableCoupons({ coupons, usedCodes });
  if (!list.length) return <EmptyState icon={<TicketPercent />} title="No coupons yet" body="Collect a few and we'll apply the best one for you." cta="Get coupons" href="/coupons" />;
  return <ul className="grid gap-2 sm:grid-cols-2">{list.map((c) => <CouponCard key={c.code} coupon={c} />)}</ul>;
}
function Addresses() {
  const { addresses, removeAddress } = useUser();
  if (!addresses.length) return <EmptyState icon={<MapPin />} title="No saved addresses" body="We save your address when you check out, so next time is faster." cta="Shop deals" href="/shop" />;
  return <ul className="grid gap-2 sm:grid-cols-2">{addresses.map((a, i) => <li key={i}><Card className="h-full"><p className="font-bold">{a.name}</p><p className="text-ink-muted">{a.line1}{a.line2 && `, ${a.line2}`}<br />{a.city}, {a.state} {a.zip}<br />{a.phone}</p><Button size="sm" variant="outline" className="mt-3" aria-label={`Delete address ${a.line1}`} onClick={() => { removeAddress(i); toast("Address deleted"); }}>Delete</Button></Card></li>)}</ul>;
}
function Profile() {
  const { profile, setProfile } = useUser();
  const db = browserSupabase();
  const [name, setName] = useState(profile?.name ?? "");
  const [email, setEmail] = useState(profile?.email ?? "");
  const [error, setError] = useState<string>();
  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!isEmail(email)) return setError("Enter a valid email, like name@example.com");
    if (db && profile) { const { error: err } = await db.auth.updateUser({ data: { full_name: name.trim() } }); if (err) return void toast.error(err.message); }
    setProfile({ name: name.trim(), email: email.trim() });
    toast.success("Profile saved");
  };
  const signOut = async () => { await db?.auth.signOut(); setProfile(null); toast("Signed out"); };
  if (db && !profile) return <Card><p className="mb-3">Sign in to manage your profile.</p><Button asChild><Link href="/login">Sign in</Link></Button></Card>;
  return (
    <Card className="max-w-md"><form onSubmit={save} noValidate className="space-y-3">
      <Field label="Name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
      <Field label="Email" type="email" autoComplete="email" value={email} error={error} readOnly={Boolean(db)} onChange={(e) => { setEmail(e.target.value); setError(undefined); }} />
      <div className="flex gap-2"><Button type="submit">Save</Button>{profile && <Button variant="outline" onClick={() => void signOut()}>Sign out</Button>}</div>
    </form></Card>
  );
}

export function AccountView({ tab }: { tab: string }) {
  const ready = useHydrated();
  useSession();
  const { rewards } = useShop();
  const profile = useUser((s) => s.profile);
  if (!ready) return <div className="space-y-3 pt-6" role="status" aria-label="Loading your account"><Skeleton className="h-9 w-48" /><Skeleton className="h-64" /></div>;
  const panel: Record<string, JSX.Element> = {
    orders: <Orders />, coupons: <Coupons />, coins: <CoinsTab />, addresses: <Addresses />, profile: <Profile key={profile?.email ?? "guest"} />,
    wishlist: <SavedGrid list="wishlist" empty={<EmptyState icon={<Heart />} title="Your wishlist is empty" body="Tap the heart on anything you like." cta="Find something" href="/shop" />} />,
  };
  const shown = tabs.filter(([id]) => rewards || (id !== "coupons" && id !== "coins"));
  const current = shown.some(([id]) => id === tab) ? tab : "orders";
  return (
    <>
      <div className="flex items-start justify-between gap-3"><PageTitle title={profile?.name ? `Hi, ${profile.name.split(" ")[0]}` : "Your account"} sub={profile ? profile.email : "You're browsing as a guest."} />{!profile && <Button asChild size="sm" className="mt-5"><Link href="/login">Sign in</Link></Button>}</div>
      <nav aria-label="Account" className="no-scrollbar -mx-3 mb-3 flex gap-1.5 overflow-x-auto px-3">{shown.map(([id, label]) => <Link key={id} href={`/account?tab=${id}`} scroll={false} aria-current={current === id ? "page" : undefined} className={cn("flex min-h-11 shrink-0 items-center rounded-full px-4 text-xs font-bold", current === id ? "bg-ink text-white" : "bg-white")}>{label}</Link>)}</nav>
      {panel[current]}
    </>
  );
}
