import { Button as ShadcnButton } from "@/ui/shadcn/button";
import Loader from "@/ui/atoms/Loader/Loader.component";

// What the templates call a button's looks, and what shadcn/ui calls them.
const VARIANTS = { primary: "default", outline: "outline", clear: "ghost", error: "destructive" };

export default function Button({ variant = "primary", isLoading = false, disabled = false, children, ...props }) {
  return (
    <ShadcnButton {...props} variant={VARIANTS[variant] ?? variant} disabled={disabled || isLoading}>
      {isLoading ? <Loader /> : null}
      {children}
    </ShadcnButton>
  );
}
