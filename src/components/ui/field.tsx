import * as Label from "@radix-ui/react-label";
import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const box = "w-full rounded-lg border border-[#8A8A8A] bg-white px-3 text-base text-ink placeholder:text-ink-muted aria-[invalid=true]:border-danger-dark sm:text-sm";

function Shell({ id, label, error, hint, className, children }: { id: string; label: string; error?: string | undefined; hint?: string | undefined; className?: string | undefined; children: ReactNode }) {
  return (
    <div className={cn("space-y-1", className)}>
      <Label.Root htmlFor={id} className="text-xs font-semibold">{label}</Label.Root>
      {children}
      {error ? <p id={`${id}-msg`} role="alert" className="text-xs font-medium text-danger-dark">{error}</p>
        : hint ? <p id={`${id}-msg`} className="text-xs text-ink-muted">{hint}</p> : null}
    </div>
  );
}
interface Extra { label: string; error?: string | undefined; hint?: string | undefined; wrapClass?: string }

export const Field = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & Extra>(({ label, error, hint, wrapClass, className, ...p }, ref) => {
  const id = useId();
  return (
    <Shell id={id} label={label} error={error} hint={hint} className={wrapClass}>
      <input ref={ref} id={id} aria-invalid={Boolean(error)} aria-describedby={error || hint ? `${id}-msg` : undefined} className={cn(box, "h-11", className)} {...p} />
    </Shell>
  );
});
Field.displayName = "Field";

export function SelectField({ label, error, hint, wrapClass, className, children, ...p }: SelectHTMLAttributes<HTMLSelectElement> & Extra) {
  const id = useId();
  return (
    <Shell id={id} label={label} error={error} hint={hint} className={wrapClass}>
      <select id={id} aria-invalid={Boolean(error)} aria-describedby={error || hint ? `${id}-msg` : undefined} className={cn(box, "h-11", className)} {...p}>{children}</select>
    </Shell>
  );
}
export function TextField({ label, error, hint, wrapClass, className, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement> & Extra) {
  const id = useId();
  return (
    <Shell id={id} label={label} error={error} hint={hint} className={wrapClass}>
      <textarea id={id} aria-invalid={Boolean(error)} aria-describedby={error || hint ? `${id}-msg` : undefined} className={cn(box, "min-h-28 py-2", className)} {...p} />
    </Shell>
  );
}
