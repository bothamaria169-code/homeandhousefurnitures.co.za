"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Address, Coupon, Order } from "@/lib/types";
import { dayKey } from "@/lib/utils";

/**
 * Everything about the shopper that lives in this browser: wishlist, coins,
 * coupons, orders and addresses.
 * TODO(production): coins, spins and check-ins must move to the server (the
 * users_coins and referrals tables are ready). Anyone can edit localStorage.
 */
export const STREAK_COINS = [10, 20, 30, 40, 50, 60, 100] as const;

interface UserState {
  profile: { name: string; email: string } | null;
  wishlist: string[];
  recent: string[];
  coins: number;
  streak: number;
  lastCheckIn: string | null;
  lastSpin: string | null;
  coupons: Coupon[];
  usedCodes: string[];
  orders: Order[];
  addresses: Address[];
  invites: { email: string; sentAt: string }[];
  referralCode: string | null;

  setProfile: (p: UserState["profile"]) => void;
  /** Returns true when the product is now on the wishlist. */
  toggleWishlist: (id: string) => boolean;
  viewed: (id: string) => void;
  addCoins: (n: number) => void;
  /** Returns the coins earned, or null if already checked in today. */
  checkIn: () => { coins: number; day: number } | null;
  markSpun: () => void;
  collect: (c: Coupon) => void;
  syncCoupons: (fresh: Coupon[]) => void;
  addOrder: (o: Order) => void;
  updateOrder: (orderNumber: string, patch: Partial<Order>) => void;
  removeOrder: (orderNumber: string) => void;
  saveAddress: (a: Address) => void;
  removeAddress: (index: number) => void;
  invite: (email: string) => boolean;
  ensureReferralCode: () => void;
}

export const useUser = create<UserState>()(
  persist(
    (set, get) => ({
      profile: null,
      wishlist: [],
      recent: [],
      coins: 0,
      streak: 0,
      lastCheckIn: null,
      lastSpin: null,
      coupons: [],
      usedCodes: [],
      orders: [],
      addresses: [],
      invites: [],
      referralCode: null,

      setProfile: (profile) => set({ profile }),
      toggleWishlist: (id) => {
        const has = get().wishlist.includes(id);
        set(({ wishlist }) => ({ wishlist: has ? wishlist.filter((x) => x !== id) : [id, ...wishlist] }));
        return !has;
      },
      viewed: (id) => set(({ recent }) => ({ recent: [id, ...recent.filter((x) => x !== id)].slice(0, 24) })),
      addCoins: (n) => set(({ coins }) => ({ coins: Math.max(0, coins + n) })),
      checkIn: () => {
        const { lastCheckIn, streak } = get();
        const now = new Date();
        const today = dayKey(now);
        if (lastCheckIn === today) return null;
        const yesterday = dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
        const day = lastCheckIn === yesterday ? (streak % 7) + 1 : 1;
        const coins = STREAK_COINS[day - 1] ?? 10;
        set((s) => ({ lastCheckIn: today, streak: day, coins: s.coins + coins }));
        return { coins, day };
      },
      markSpun: () => set({ lastSpin: dayKey() }),
      collect: (c) =>
        set(({ coupons, usedCodes }) => ({
          coupons: [c, ...coupons.filter((x) => x.code !== c.code)],
          // Winning a reward again makes its code usable again.
          usedCodes: c.source === "public" ? usedCodes : usedCodes.filter((u) => u !== c.code),
        })),
      syncCoupons: (fresh) =>
        set(({ coupons }) => ({
          coupons: coupons
            .map((c) => fresh.find((f) => f.code === c.code) ?? c)
            .filter((c) => new Date(c.expires_at) > new Date()),
        })),
      addOrder: (o) =>
        set((s) => ({
          orders: [o, ...s.orders.filter((x) => x.order_number !== o.order_number)],
          usedCodes: o.coupon_code && o.status !== "pending" ? [...s.usedCodes, o.coupon_code] : s.usedCodes,
        })),
      updateOrder: (n, patch) => set(({ orders }) => ({ orders: orders.map((o) => (o.order_number === n ? { ...o, ...patch } : o)) })),
      removeOrder: (n) => set(({ orders }) => ({ orders: orders.filter((o) => o.order_number !== n) })),
      saveAddress: (a) =>
        set(({ addresses }) => ({
          addresses: [a, ...addresses.filter((x) => !(x.line1 === a.line1 && x.zip === a.zip && x.name === a.name))].slice(0, 6),
        })),
      removeAddress: (i) => set(({ addresses }) => ({ addresses: addresses.filter((_, n) => n !== i) })),
      invite: (email) => {
        const e = email.trim().toLowerCase();
        if (get().invites.some((x) => x.email === e)) return false;
        set(({ invites }) => ({ invites: [{ email: e, sentAt: new Date().toISOString() }, ...invites] }));
        return true;
      },
      ensureReferralCode: () => {
        if (!get().referralCode) set({ referralCode: `BOOM${Math.random().toString(36).slice(2, 7).toUpperCase()}` });
      },
    }),
    { name: "homeandhouse-user", version: 1 },
  ),
);

/** Coupons the shopper holds and has not used yet. */
export const usableCoupons = (s: Pick<UserState, "coupons" | "usedCodes">) =>
  s.coupons.filter((c) => !s.usedCodes.includes(c.code));
