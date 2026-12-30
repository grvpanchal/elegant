import MuiSkeleton from "@mui/material/Skeleton";

export default function Skeleton({ variant = "text", height, width, style }) {
  const shape = height ? "rounded" : "text";
  return <MuiSkeleton variant={variant === "circle" ? "circular" : shape} height={height} width={width} style={style} />;
}
