/** The theme's variables, read from the stylesheet the page has: a new one in tokens.css is in Foundation already. */
import { html } from 'lit-html';

export function tokens(prefixes) {
  const names = [...document.styleSheets]
    .filter(({ href }) => !href || href.startsWith(location.origin))
    .flatMap(({ cssRules }) => [...cssRules])
    .filter(({ selectorText }) => selectorText === ':root')
    .flatMap(({ style }) => [...style])
    .filter((name) => prefixes.some((prefix) => name === `--${prefix}` || name.startsWith(`--${prefix}-`)));
  const values = getComputedStyle(document.documentElement);
  return [...new Set(names)].map((name) => ({ name, value: values.getPropertyValue(name).trim() }));
}

/** `sample` draws one variable. It gets the name, to use as `var(--name)`. */
export const tokenTable = (prefixes, sample) => html`<table>
  <thead>
    <tr>
      <th>Variable</th>
      <th>Value</th>
      <th>Sample</th>
    </tr>
  </thead>
  <tbody>
    ${tokens(prefixes).map(
      ({ name, value }) => html`<tr>
        <td><code style="white-space: nowrap">${name}</code></td>
        <td>${value}</td>
        <td>${sample(name)}</td>
      </tr>`,
    )}
  </tbody>
</table>`;
