import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { DocsContainer } from '@storybook/addon-docs/blocks';
import theme from '../src/ui/theme';

/** Stories and documentation pages both get the theme, as the app does. */
const Themed = ({ children }) => (
  <ThemeProvider theme={theme} defaultMode="light" storageManager={null}>
    <CssBaseline />
    {children}
  </ThemeProvider>
);

/** @type { import('@storybook/react').Preview } */
const preview = {
  decorators: [(Story) => <Themed><Story /></Themed>],
  parameters: {
    docs: {
      container: ({ children, ...props }) => <DocsContainer {...props}><Themed>{children}</Themed></DocsContainer>,
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
    options: {
      storySort: {
        order: ['Foundation', ['Spacing', 'Colors', 'Animations', 'Radii', 'Fonts', 'Shadows'], 'Atoms', 'Molecules', 'Organisms', 'Skeletons', 'Templates'],
      },
    },
  },
  tags: ['autodocs'],
};

export default preview;
