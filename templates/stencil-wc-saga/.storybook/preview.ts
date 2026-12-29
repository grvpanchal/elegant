import '../src/ui/theme.css';

// Registers every component, so a story can draw the ones nested inside it.
import.meta.glob('../src/ui/**/*.component.tsx', { eager: true });

const preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    options: {
      storySort: {
        order: ['Foundation', ['Spacing', 'Colors', 'Animations', 'Radii', 'Fonts', 'Shadows'], 'Atoms', 'Molecules', 'Organisms', 'Skeletons', 'Templates'],
      },
    },
  },
};

export default preview;
