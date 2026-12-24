// Stencil's runtime adds `globalStyles` to every shadow root. In the app build
// the compiler fills it from `globalStyle` in stencil.config.ts; Storybook and
// the tests run without that build, so .storybook/main.ts and vitest.config.ts
// point the runtime here instead.
import theme from '../src/ui/theme.css?inline';

export const globalStyles = theme;
export const globalScripts = () => {};
