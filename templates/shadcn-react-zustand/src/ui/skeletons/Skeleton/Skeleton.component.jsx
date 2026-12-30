import { cn } from "cn";
import { Skeleton as ShadcnSkeleton } from "@/ui/shadcn/skeleton";

export default function Skeleton({ variant = "text", height, width, style }) {
  return (
    <ShadcnSkeleton
      className={cn("h-4 w-full", variant === "circle" && "rounded-full")}
      style={{ ...style, height, width }}
    />
  );
}
