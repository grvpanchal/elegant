import { ConfigState, UPDATE_CONFIG } from "./config.type";

export const updateConfig = (payload: Partial<ConfigState>) => ({
  type: UPDATE_CONFIG,
  payload,
});
