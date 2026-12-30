import { createContext, useContext } from "react";

/*
What a component may ask the app for without knowing the app. AtomicProvider fills it from
the store. Without a provider, as in a story, these values are used.
*/
const atomicContext = createContext({ theme: "light", components: {}, modules: {} });

export const useAtomicContext = () => useContext(atomicContext);

export default atomicContext;
