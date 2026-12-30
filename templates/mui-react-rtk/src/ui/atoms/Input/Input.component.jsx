import TextField from "@mui/material/TextField";

/** A field with a name for a screen reader: `label`, or else the placeholder. */
export default function Input({ label, ...props }) {
  return (
    <TextField
      size="small"
      fullWidth
      {...props}
      label={label}
      slotProps={{ htmlInput: { "aria-label": label ? undefined : props.placeholder } }}
    />
  );
}
