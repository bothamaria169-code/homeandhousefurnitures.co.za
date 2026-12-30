import { SettingsForm } from "@/components/admin/settings-form";
import { PageTitle } from "@/components/ui/misc";
import { requireAdmin } from "@/lib/admin-auth";
import { getSettings } from "@/lib/db";
export default function Page() { requireAdmin(); return <><PageTitle title="Settings" sub="Shoppers see these on your website as soon as you save." /><SettingsForm settings={getSettings()} /></>; }
