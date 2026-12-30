import { getJson } from "@/lib/api";
export const sendJson = <T = unknown>(url: string, method: "POST" | "PUT" | "PATCH" | "DELETE", body?: unknown) =>
  getJson<T>(url, { method, headers: { "Content-Type": "application/json" }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });

/** First problem per field, keyed by its path, such as "options.0.stock". */
export function problems(issues: readonly { path: PropertyKey[]; message: string }[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of issues) out[i.path.map(String).join(".")] ??= i.message;
  return out;
}
/** "" -> NaN, so an empty box is reported and never read as zero. */
export const num = (s: string) => (s.trim() ? Number(s) : NaN);
export const optionalNum = (s: string) => (s.trim() ? Number(s) : null);
export const focusFirstError = (form: HTMLFormElement | null) => requestAnimationFrame(() => form?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
