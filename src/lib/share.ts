import { toast } from "sonner";
/** Opens the phone's share sheet, or copies the link on desktop. */
export async function share(title: string, text: string, url: string): Promise<void> {
  try {
    if (navigator.share) return await navigator.share({ title, text, url });
    await navigator.clipboard.writeText(url);
    toast.success("Link copied");
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") return; // They closed the share sheet.
    toast.error("Couldn't share automatically. Copy this link:", { description: url, duration: 10_000 });
  }
}
