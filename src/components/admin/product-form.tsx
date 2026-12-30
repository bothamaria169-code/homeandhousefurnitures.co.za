"use client";
import { ImagePlus, Plus, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ProductImage } from "@/components/product/product-image";
import { Button } from "@/components/ui/button";
import { Field, SelectField, TextField } from "@/components/ui/field";
import { Card } from "@/components/ui/misc";
import { categories } from "@/data/categories";
import { getJson } from "@/lib/api";
import { productSchema, type OwnProduct } from "@/lib/shop-types";
import type { CategorySlug } from "@/lib/types";
import { focusFirstError, num, optionalNum, problems, sendJson } from "./send";

interface Row { key: number; id: string | null; color: string; size: string; extra: string; stock: string }

/** Shrinks a photo in the browser. This also drops hidden data such as where it was taken. */
async function shrink(file: File): Promise<Blob> {
  const img = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => { throw new Error(`We can't read ${file.name}. Please use a JPG or PNG photo.`); });
  const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(img.width * scale)); c.height = Math.max(1, Math.round(img.height * scale));
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("This browser can't prepare photos.");
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(img, 0, 0, c.width, c.height);
  img.close();
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("This browser can't prepare photos."))), "image/jpeg", 0.85));
}

export function ProductForm({ product: p }: { product: OwnProduct | null }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [v, setV] = useState({
    name: p?.name ?? "", category: (p?.category ?? "sofas") as CategorySlug, description: p?.description ?? "", price: p ? String(p.price) : "", was: p?.was ? String(p.was) : "",
    dimensions: p?.dimensions ?? "", specs: p?.specs ?? "", care: p?.care ?? "", freeDelivery: p?.freeDelivery ?? false, visible: p?.visible ?? true,
  });
  const [photos, setPhotos] = useState<string[]>(p?.photos ?? []);
  const [rows, setRows] = useState<Row[]>(() => (p?.options ?? [{ id: null, color: "", size: "", extra: 0, stock: 1 }]).map((o, key) => ({ key, id: o.id, color: o.color, size: o.size, extra: String(o.extra), stock: String(o.stock) })));
  const nextKey = useRef(rows.length);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<"save" | "photos" | null>(null);
  const err = (k: string) => errors[k] || undefined;
  const bind = (k: "name" | "description" | "price" | "was" | "dimensions" | "specs" | "care") => ({ value: v[k], error: err(k), onChange: (e: { target: { value: string } }) => { setV({ ...v, [k]: e.target.value }); setErrors({ ...errors, [k]: "" }); } });
  const setRow = (key: number, patch: Partial<Row>) => { setRows(rows.map((r) => (r.key === key ? { ...r, ...patch } : r))); setErrors({}); };

  const addPhotos = async (files: File[]) => {
    const room = 8 - photos.length;
    if (files.length > room) toast.error(`You can have up to 8 photos. We'll add the first ${room}.`);
    setBusy("photos");
    for (const f of files.slice(0, room)) {
      try {
        const { path } = await getJson<{ path: string }>("/api/admin/photos", { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: await shrink(f) });
        setPhotos((list) => [...list, path]);
        setErrors((e) => ({ ...e, photos: "" }));
      } catch (e) { toast.error(e instanceof Error ? e.message : "A photo didn't upload."); }
    }
    setBusy(null);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = productSchema.safeParse({ ...v, price: num(v.price), was: optionalNum(v.was), photos, options: rows.map((r) => ({ id: r.id, color: r.color, size: r.size, extra: r.extra.trim() ? Number(r.extra) : 0, stock: num(r.stock) })) });
    if (!parsed.success) { setErrors(problems(parsed.error.issues)); toast.error("Please fix the fields marked in red."); return void focusFirstError(form.current); }
    setErrors({}); setBusy("save");
    try {
      await sendJson(p ? `/api/admin/products/${p.id}` : "/api/admin/products", p ? "PUT" : "POST", parsed.data);
      toast.success(parsed.data.visible ? "Saved and showing in the store." : "Saved. It's hidden from the store.");
      router.push("/admin/products"); router.refresh();
    } catch (x) { toast.error(x instanceof Error ? x.message : "Couldn't save."); setBusy(null); }
  };
  const remove = async () => {
    if (!p || !window.confirm(`Delete ${p.name} and its photos for good? To take it off the store for a while, untick "Show in the store" instead.`)) return;
    setBusy("save");
    try { await sendJson(`/api/admin/products/${p.id}`, "DELETE"); toast.success("Product deleted."); router.push("/admin/products"); router.refresh(); }
    catch (x) { toast.error(x instanceof Error ? x.message : "Couldn't delete it."); setBusy(null); }
  };
  const rand = { type: "number", inputMode: "decimal" as const, min: 0, step: "0.01" };
  const tick = (k: "visible" | "freeDelivery", label: string) => <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold"><input type="checkbox" checked={v[k]} onChange={(e) => { setV({ ...v, [k]: e.target.checked }); setErrors({ ...errors, photos: "" }); }} className="h-5 w-5 accent-[#B34700]" />{label}</label>;

  return (
    <form ref={form} onSubmit={submit} noValidate className="space-y-3">
      <Card className="space-y-3">
        <Field label="Product name" maxLength={120} {...bind("name")} />
        <SelectField label="Category" value={v.category} onChange={(e) => setV({ ...v, category: e.target.value as CategorySlug })}>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</SelectField>
        <TextField label="Description" maxLength={3000} {...bind("description")} />
        <div className="grid gap-3 sm:grid-cols-2"><Field label="Price (R)" {...rand} {...bind("price")} /><Field label="Old price (R), optional" hint="Shown crossed out. Only use a price you really charged." {...rand} {...bind("was")} /></div>
      </Card>
      <Card>
        <h2 className="text-base">Photos</h2><p className="mb-3 text-xs text-ink-muted">Use your own photos of this product. The first one is the main photo.</p>
        <ul className="flex flex-wrap gap-2">{photos.map((src, i) => (
          <li key={src} className="relative h-28 w-28 overflow-hidden rounded-lg border border-line"><ProductImage src={src} alt={`Photo ${i + 1}`} category={v.category} sizes="112px" />
            <button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => setPhotos(photos.filter((x) => x !== src))} className="absolute right-1 top-1 grid h-8 w-8 place-items-center rounded-full bg-white shadow"><X size={15} /></button>
            {i > 0 && <button type="button" onClick={() => setPhotos([src, ...photos.filter((x) => x !== src)])} aria-label={`Make photo ${i + 1} the main photo`} className="absolute inset-x-0 bottom-0 bg-ink/80 py-1.5 text-2xs font-bold text-white">Make main</button>}
          </li>
        ))}
          {photos.length < 8 && <li><label className="flex h-28 w-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-[#8A8A8A] text-xs font-semibold focus-within:outline focus-within:outline-2 focus-within:outline-ink hover:bg-surface"><ImagePlus size={22} aria-hidden />{busy === "photos" ? "Uploading…" : "Add photos"}<input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy !== null} aria-invalid={Boolean(err("photos"))} className="sr-only" onChange={(e) => { const files = Array.from(e.target.files ?? []); e.target.value = ""; if (files.length) void addPhotos(files); }} /></label></li>}
        </ul>
        {err("photos") && <p role="alert" className="mt-2 text-xs font-medium text-danger-dark">{err("photos")}</p>}
      </Card>
      <Card>
        <h2 className="text-base">Stock and options</h2><p className="mb-3 text-xs text-ink-muted">One kind only? Leave colour and size empty. Otherwise add a line for each colour or size.</p>
        <ul className="space-y-4">{rows.map((r, i) => (
          <li key={r.key} className="flex items-start gap-2 border-b border-line pb-4 last:border-0 last:pb-0">
            <div className="grid min-w-0 flex-1 grid-cols-2 gap-2 sm:grid-cols-4">
              <Field label="Colour" maxLength={40} value={r.color} error={err(`options.${i}.color`)} onChange={(e) => setRow(r.key, { color: e.target.value })} />
              <Field label="Size" maxLength={40} value={r.size} error={err(`options.${i}.size`)} onChange={(e) => setRow(r.key, { size: e.target.value })} />
              <Field label="Extra cost (R)" {...rand} value={r.extra} error={err(`options.${i}.extra`)} onChange={(e) => setRow(r.key, { extra: e.target.value })} />
              <Field label="In stock" type="number" inputMode="numeric" min={0} value={r.stock} error={err(`options.${i}.stock`)} onChange={(e) => setRow(r.key, { stock: e.target.value })} />
            </div>
            {rows.length > 1 && <button type="button" aria-label={`Remove option ${i + 1}`} onClick={() => { setRows(rows.filter((x) => x.key !== r.key)); setErrors({}); }} className="mt-5 grid h-11 w-9 shrink-0 place-items-center text-ink-muted hover:text-danger-dark"><Trash2 size={17} /></button>}
          </li>
        ))}</ul>
        {rows.length < 60 && <Button size="sm" variant="outline" className="mt-3" onClick={() => setRows([...rows, { key: nextKey.current++, id: null, color: "", size: "", extra: "0", stock: "1" }])}><Plus size={15} aria-hidden />Add an option</Button>}
      </Card>
      <Card className="space-y-3">
        <h2 className="text-base">More details (optional)</h2>
        <Field label="Dimensions" maxLength={300} placeholder="200 cm wide x 90 cm deep x 85 cm high" {...bind("dimensions")} />
        <TextField label="Specs, one per line" maxLength={2000} placeholder={"Frame: Steel\nLoad limit: 300 kg"} {...bind("specs")} />
        <TextField label="Care" maxLength={1000} className="min-h-20" {...bind("care")} />
      </Card>
      <Card>{tick("visible", "Show in the store")}{tick("freeDelivery", "Free delivery for this product")}</Card>
      <div className="flex gap-2"><Button type="submit" size="lg" className="flex-1" disabled={busy !== null}>{busy === "save" ? "Saving…" : "Save product"}</Button>{p && <Button size="lg" variant="outline" disabled={busy !== null} onClick={() => void remove()}>Delete</Button>}</div>
    </form>
  );
}
