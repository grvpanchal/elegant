import type { Preview } from '@storybook/vue3'
import '../src/ui/theme.css'

const preview: Preview = {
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
  tags: ['autodocs'],
}

export default preview
