import { cn } from "cn";
import { buttonVariants } from "@/ui/shadcn/button";

export default function Link({ href = "#", isActive = false, className, children, ...props }) {
  return (
    <a
      {...props}
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={cn(buttonVariants({ variant: "link" }), isActive && "underline", className)}
    >
      {children}
    </a>
  );
}
