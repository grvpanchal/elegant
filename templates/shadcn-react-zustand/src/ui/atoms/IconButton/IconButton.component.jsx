import Button from "@/ui/atoms/Button/Button.component";
import { icons } from "@/utils/icons";

/** A button that shows only an icon. `alt` is its name for a screen reader. */
export default function IconButton({ iconName, alt, variant = "clear", size = "16", ...props }) {
  const Icon = icons[iconName];
  return (
    <Button {...props} variant={variant} size="icon" aria-label={alt}>
      {Icon ? <Icon aria-hidden="true" style={{ width: `${size}px`, height: `${size}px` }} /> : null}
    </Button>
  );
}
