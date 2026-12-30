import theme from '../../src/ui/theme';

/**
 * The variables that Material UI makes of the theme, those whose names start with one of `prefixes`
 * after "--mui-", with their values in the light theme. A page asks for its group of SCARFS, so what
 * is changed in theme.js shows up in Storybook by itself. The "Channel" ones only repeat a colour.
 */
export function tokens(...prefixes) {
  const light = Object.assign({}, ...theme.generateStyleSheets().map((sheet) => ({ ...sheet[':root'], ...sheet[':root, .light'] })));
  return prefixes.flatMap((prefix) =>
    Object.entries(light)
      .filter(([name]) => name.startsWith(`--mui-${prefix}`) && !name.endsWith('Channel'))
      .map(([name, value]) => ({ name, value })),
  );
}
