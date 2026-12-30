import MuiLink from "@mui/material/Link";

export default function Link({ href = "#", isActive = false, children, ...props }) {
  return (
    <MuiLink {...props} href={href} aria-current={isActive ? "page" : undefined} underline={isActive ? "always" : "hover"}>
      {children}
    </MuiLink>
  );
}
