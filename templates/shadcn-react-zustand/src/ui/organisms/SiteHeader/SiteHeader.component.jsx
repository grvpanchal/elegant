import IconButton from "@/ui/atoms/IconButton/IconButton.component";

export default function SiteHeader({ headerData, events }) {
  const { brandName, theme } = headerData;
  const isDark = theme === "dark";
  return (
    <header className="flex items-center justify-between">
      <h1 className="text-2xl font-semibold tracking-tight">{brandName}</h1>
      <IconButton
        alt={`Switch to ${isDark ? "light" : "dark"} theme`}
        iconName={isDark ? "sun" : "moon"}
        size="20"
        onClick={() => events.onThemeChangeClick()}
      />
    </header>
  );
}
