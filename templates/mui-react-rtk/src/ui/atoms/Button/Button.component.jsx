import MuiButton from "@mui/material/Button";

// What the templates call a button's looks, and what Material UI calls them.
const VARIANTS = {
  primary: { variant: "contained" },
  outline: { variant: "outlined" },
  clear: { variant: "text" },
  error: { variant: "contained", color: "error" },
};

export default function Button({ variant = "primary", isLoading = false, children, ...props }) {
  return (
    <MuiButton disableElevation {...props} {...(VARIANTS[variant] ?? { variant })} loading={isLoading}>
      {children}
    </MuiButton>
  );
}
