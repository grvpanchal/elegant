/**
 * The theme's variables whose names start with one of `prefixes`, with the values
 * the page has now. A page asks for its group of SCARFS, so a variable added to
 * theme.css is in Storybook without being listed anywhere else.
 */
export function tokens(...prefixes) {
  const names = [...document.styleSheets, ...document.adoptedStyleSheets]
    .flatMap(rulesOf)
    .filter(({ selectorText }) => selectorText?.split(', ').includes(':root'))
    .flatMap(({ style }) => [...style])
    .filter((name) => prefixes.some((prefix) => name.startsWith(`--${prefix}`)));
  const values = getComputedStyle(document.documentElement);
  return [...new Set(names)].map((name) => ({ name, value: values.getPropertyValue(name).trim() }));
}

/** The browser does not let a page read a stylesheet from another origin, such as a CDN. */
function rulesOf(sheet) {
  try {
    return [...sheet.cssRules];
  } catch {
    return [];
  }
}
