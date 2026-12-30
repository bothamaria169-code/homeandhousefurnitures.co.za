import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { PageTitle } from "@/components/ui/misc";
import { requireAdmin } from "@/lib/admin-auth";
import { getOwnProduct } from "@/lib/db";
export default function Page({ params }: { params: { id: string } }) {
  requireAdmin();
  const p = getOwnProduct(params.id);
  if (!p) notFound();
  return <><PageTitle title={p.name} /><ProductForm key={p.id} product={p} /></>;
}
