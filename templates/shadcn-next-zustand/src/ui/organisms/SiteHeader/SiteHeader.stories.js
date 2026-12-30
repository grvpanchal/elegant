import { fn } from "storybook/test";
import SiteHeader from "./SiteHeader.component";

export default { title: "Organisms/SiteHeader", component: SiteHeader, args: { events: { onThemeChangeClick: fn() } } };

export const Default = { args: { headerData: { brandName: "Todo App", theme: "light" } } };
