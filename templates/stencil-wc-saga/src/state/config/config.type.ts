export const UPDATE_CONFIG = "UPDATE_CONFIG";

export interface ConfigState {
  name: string;
  lang: string;
  themeMode: string;
  theme: "light" | "dark";
}
