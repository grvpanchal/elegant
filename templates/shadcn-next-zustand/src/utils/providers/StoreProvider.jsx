"use client";

import { createContext, useContext, useState } from "react";
import { useStore } from "zustand";
import { createAppStore } from "@/state";

const storeContext = createContext(null);

/** A store for each visit. One made in a module, as in a browser-only app, would be shared by everyone the server answers. */
export default function StoreProvider({ children, preloadedState }) {
  const [store] = useState(() => createAppStore(preloadedState));
  return <storeContext.Provider value={store}>{children}</storeContext.Provider>;
}

/** Reads the store of this visit: useAppStore((state) => state.config.theme) */
export const useAppStore = (selector) => useStore(useContext(storeContext), selector);
