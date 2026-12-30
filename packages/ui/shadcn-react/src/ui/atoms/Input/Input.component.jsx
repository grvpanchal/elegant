"use client";

import { useId } from "react";
import { Input as ShadcnInput } from "@/ui/shadcn/input";
import { Label } from "@/ui/shadcn/label";

/** A field with a name for a screen reader: `label`, or else the placeholder. */
export default function Input({ id, label, ...props }) {
  const ownId = useId();
  const inputId = id ?? ownId;
  return (
    <div className="w-full">
      <Label htmlFor={inputId} className="sr-only">
        {label ?? props.placeholder}
      </Label>
      <ShadcnInput {...props} id={inputId} />
    </div>
  );
}
