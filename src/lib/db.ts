import "server-only";
import { randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import type { DatabaseSync } from "node:sqlite";
import type { InboxItem, InboxKind, OwnProduct, ProductInput, Settings } from "./shop-types";

/**
 * The shop's own data: products, settings and the inbox, in one SQLite file.
 * Everything, photos included, lives under DATA_DIR, so that folder is the backup.
 */
export const dataDir = path.resolve(process.env.DATA_DIR || "data");
export const photoDir = path.join(dataDir, "photos");

const holder = globalThis as unknown as { shopDb?: DatabaseSync };
function db(): DatabaseSync {
  if (holder.shopDb) return holder.shopDb;
  mkdirSync(photoDir, { recursive: true });
  // Loaded this way because Next 14's bundler does not know node:sqlite.
  const { DatabaseSync: Sqlite } = process.getBuiltinModule("node:sqlite");
  const d = new Sqlite(path.join(dataDir, "shop.db"));
  d.exec(`
    pragma journal_mode = wal;
    pragma busy_timeout = 5000;
    create table if not exists kv (key text primary key, value text not null);
    create table if not exists products (id text primary key, slug text not null unique, data text not null, created_at text not null);
    create table if not exists inbox (id text primary key, kind text not null, name text not null, email text not null, phone text not null,
      body text not null, done integer not null default 0, created_at text not null);
  `);
  holder.shopDb = d;
  return d;
}
export const newId = () => randomBytes(8).toString("hex");

function getKv(key: string): string | null {
  const row = db().prepare("select value from kv where key = ?").get(key) as { value: string } | undefined;
  return row?.value ?? null;
}
const setKv = (key: string, value: string) => void db().prepare("insert into kv values (?, ?) on conflict (key) do update set value = excluded.value").run(key, value);

export function getSettings(): Settings | null {
  const raw = getKv("settings");
  return raw ? (JSON.parse(raw) as Settings) : null;
}
export const saveSettings = (s: Settings) => setKv("settings", JSON.stringify(s));

/** Signs admin sessions. Made once and kept with the data. */
export function sessionSecret(): string {
  db().prepare("insert or ignore into kv values ('session_secret', ?)").run(randomBytes(32).toString("hex"));
  return getKv("session_secret") ?? "";
}

interface ProductRow { id: string; slug: string; data: string; created_at: string }
const toOwn = (r: ProductRow): OwnProduct => ({ ...(JSON.parse(r.data) as ProductInput), id: r.id, slug: r.slug, createdAt: r.created_at });
export const listOwnProducts = (): OwnProduct[] => (db().prepare("select * from products order by created_at desc, id").all() as unknown as ProductRow[]).map(toOwn);
export function getOwnProduct(id: string): OwnProduct | null {
  const row = db().prepare("select * from products where id = ?").get(id) as unknown as ProductRow | undefined;
  return row ? toOwn(row) : null;
}

const slugify = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "product";

/** Creates or updates a product. The web address never changes, so shared links keep working. */
export function saveOwnProduct(input: ProductInput, id: string | null): OwnProduct | null {
  const old = id ? getOwnProduct(id) : null;
  if (id && !old) return null;
  const known = new Set(old?.options.map((o) => o.id));
  const productId = id ?? `own_${newId()}`;
  const used = new Set<string>();
  const options = input.options.map((o) => {
    const keep = o.id && known.has(o.id) && !used.has(o.id) ? o.id : `${productId}_${newId()}`;
    used.add(keep);
    return { ...o, id: keep };
  });
  const data = JSON.stringify({ ...input, options });
  if (old) db().prepare("update products set data = ? where id = ?").run(data, productId);
  else {
    const base = slugify(input.name);
    const taken = db().prepare("select 1 from products where slug = ?");
    let slug = base;
    for (let n = 2; taken.get(slug); n++) slug = `${base}-${n}`;
    db().prepare("insert into products values (?, ?, ?, ?)").run(productId, slug, data, new Date().toISOString());
  }
  return getOwnProduct(productId);
}
export const deleteOwnProduct = (id: string) => void db().prepare("delete from products where id = ?").run(id);

export function addToInbox(kind: InboxKind, m: { name: string; email: string; phone: string; body: string }): void {
  db().prepare("insert into inbox values (?, ?, ?, ?, ?, ?, 0, ?)").run(newId(), kind, m.name, m.email, m.phone, m.body, new Date().toISOString());
}
export function listInbox(): InboxItem[] {
  const rows = db().prepare("select * from inbox order by done, created_at desc limit 500").all() as unknown as (Omit<InboxItem, "done" | "createdAt"> & { done: number; created_at: string })[];
  return rows.map(({ created_at, done, ...r }) => ({ ...r, done: done === 1, createdAt: created_at }));
}
export const countInbox = () => (db().prepare("select count(*) as n from inbox where done = 0").get() as { n: number }).n;
export const setInboxDone = (id: string, done: boolean) => db().prepare("update inbox set done = ? where id = ?").run(done ? 1 : 0, id).changes > 0;
export const deleteInbox = (id: string) => db().prepare("delete from inbox where id = ?").run(id).changes > 0;
