import CircularProgress from "@mui/material/CircularProgress";

export default function Loader({ size = "1rem", color }) {
  return <CircularProgress aria-label="Loading" size={size} style={{ color }} />;
}
