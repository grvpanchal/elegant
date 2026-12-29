import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

// The way back to the site.
addons.setConfig({
  theme: create({ base: 'light', brandTitle: 'Elegant', brandUrl: '/', brandTarget: '_self', colorPrimary: '#fe854c', colorSecondary: '#b9460f' }),
});
