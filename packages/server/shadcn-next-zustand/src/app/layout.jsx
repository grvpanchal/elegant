import "@/ui/theme.css";
import Providers from "./providers";

export const metadata = {
  title: "Todo App",
  description: "Elegant Next.js + shadcn/ui + Zustand todo app",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
