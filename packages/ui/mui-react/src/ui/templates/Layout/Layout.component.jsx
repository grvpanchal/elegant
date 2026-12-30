import Container from "@mui/material/Container";

export default function Layout({ children }) {
  return (
    <Container component="main" maxWidth="sm" sx={{ display: "flex", flexDirection: "column", gap: 3, py: 3 }}>
      {children}
    </Container>
  );
}
