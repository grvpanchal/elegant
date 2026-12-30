import { useSelector } from "react-redux";
import atomicContext from "../atomicContext";

/*
Play with the theme provider here. 
This component can be custom based on requirements on Atomic Design and Framework
*/

const AtomicProvider = ({ children, components, modules }) => {
  const theme = useSelector((state) => state.config.theme);
  return (
    <atomicContext.Provider value={{ components, modules, children, theme }}>
      {children}
    </atomicContext.Provider>
  );
};

export default AtomicProvider;
