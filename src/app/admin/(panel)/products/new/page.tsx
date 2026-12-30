import { ProductForm } from "@/components/admin/product-form";
import { PageTitle } from "@/components/ui/misc";
import { requireAdmin } from "@/lib/admin-auth";
export default function Page() { requireAdmin(); return <><PageTitle title="Add a product" /><ProductForm product={null} /></>; }
