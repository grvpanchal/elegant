"use client";

import SiteHeader from "@/ui/organisms/SiteHeader/SiteHeader.component";
import { useAppStore } from "@/utils/providers/StoreProvider";

export default function SiteHeaderContainer() {
  const { name, theme } = useAppStore((state) => state.config);
  const updateConfig = useAppStore((state) => state.updateConfig);

  const events = {
    onThemeChangeClick: () => updateConfig({ theme: theme === "light" ? "dark" : "light" }),
  };

  return <SiteHeader headerData={{ brandName: name, theme }} events={events} />;
}
