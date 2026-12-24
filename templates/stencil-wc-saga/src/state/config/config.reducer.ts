import { ConfigState, UPDATE_CONFIG } from "./config.type";
import initialConfigState from "./config.initial";

const config = (state: ConfigState = initialConfigState, action: { type: string; payload?: Partial<ConfigState> }): ConfigState => {
  switch (action.type) {
    case UPDATE_CONFIG:
      return {
        ...state,
        ...action.payload,
      };

    default:
      return state;
  }
};

export default config;
