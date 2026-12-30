import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const styles = cva(
  "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-bold transition active:scale-[.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-primary text-ink hover:bg-[#FF7D1F]",
        danger: "bg-danger-dark text-white hover:bg-[#AC1826]",
        dark: "bg-ink text-white hover:bg-black",
        outline: "border border-ink/30 bg-white text-ink hover:border-ink",
        soft: "bg-primary-soft text-primary-dark hover:bg-[#FFE3CF]",
        ghost: "text-ink hover:bg-black/5",
      },
      size: { sm: "h-9 px-4 text-xs", md: "h-11 px-5 text-sm", lg: "h-12 px-6 text-base", icon: "h-11 w-11" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof styles> {
  asChild?: boolean;
}
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild, type, ...props }, ref) => {
  const Comp = asChild ? Slot : "button";
  return <Comp ref={ref} className={cn(styles({ variant, size }), className)} {...(asChild ? {} : { type: type ?? "button" })} {...props} />;
});
Button.displayName = "Button";
