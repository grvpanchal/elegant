/* redux-thunk 3.1.0, https://github.com/reduxjs/redux-thunk, unmodified. MIT, (c) 2015-present Dan Abramov. */
// src/index.ts
function createThunkMiddleware(extraArgument) {
  const middleware = ({ dispatch, getState }) => (next) => (action) => {
    if (typeof action === "function") {
      return action(dispatch, getState, extraArgument);
    }
    return next(action);
  };
  return middleware;
}
var thunk = createThunkMiddleware();
var withExtraArgument = createThunkMiddleware;
export {
  thunk,
  withExtraArgument
};
