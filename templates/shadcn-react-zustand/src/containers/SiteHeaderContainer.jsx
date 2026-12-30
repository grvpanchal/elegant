import useStore from "@/state";
import SiteHeader from "@/ui/organisms/SiteHeader/SiteHeader.component";

export default function SiteHeaderContainer() {
  const { name, theme } = useStore((state) => state.config);
  const updateConfig = useStore((state) => state.updateConfig);

  const events = {
    onThemeChangeClick: () => updateConfig({ theme: theme === "light" ? "dark" : "light" }),
  };

  return <SiteHeader headerData={{ brandName: name, theme }} events={events} />;
}
