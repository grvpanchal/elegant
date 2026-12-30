import { useDispatch, useSelector } from "react-redux";
import { updateConfig } from "@/state/config/config.actions";
import SiteHeader from "@/ui/organisms/SiteHeader/SiteHeader.component";

export default function SiteHeaderContainer() {
  const { name, theme } = useSelector((state) => state.config);
  const dispatch = useDispatch();

  const events = {
    onThemeChangeClick: () => dispatch(updateConfig({ theme: theme === "light" ? "dark" : "light" })),
  };

  return <SiteHeader headerData={{ brandName: name, theme }} events={events} />;
}
