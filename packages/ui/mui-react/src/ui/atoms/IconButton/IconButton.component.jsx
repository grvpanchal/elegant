import MuiIconButton from "@mui/material/IconButton";
import { icons } from "@/utils/icons";

/** A button that shows only an icon. `alt` is its name for a screen reader. */
export default function IconButton({ iconName, alt, size = "20", color = "inherit", ...props }) {
  const Icon = icons[iconName];
  return (
    <MuiIconButton {...props} color={color} aria-label={alt}>
      {Icon ? <Icon sx={{ fontSize: `${size}px` }} /> : null}
    </MuiIconButton>
  );
}
