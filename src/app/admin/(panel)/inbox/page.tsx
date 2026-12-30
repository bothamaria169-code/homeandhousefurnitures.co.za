import { InboxList } from "@/components/admin/inbox-list";
import { PageTitle } from "@/components/ui/misc";
import { requireAdmin } from "@/lib/admin-auth";
import { listInbox } from "@/lib/db";
export default function Page() { requireAdmin(); return <><PageTitle title="Inbox" sub="Quote requests and messages from your website." /><InboxList items={listInbox()} /></>; }
