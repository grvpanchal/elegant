"use client";

import ConfigContainer from "@/containers/ConfigContainer";
import StoreProvider from "@/utils/providers/StoreProvider";

// The server answers before the browser reads the todos, so its page starts with the skeletons.
const preloadedState = { todo: { isContentLoading: true } };

export default function Providers({ children }) {
  return (
    <StoreProvider preloadedState={preloadedState}>
      <ConfigContainer />
      {children}
    </StoreProvider>
  );
}
