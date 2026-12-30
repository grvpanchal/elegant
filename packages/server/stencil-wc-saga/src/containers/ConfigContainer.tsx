import { Component, Host, h } from '@stencil/core';
import connect from '../utils/connect';

/** Draws nothing: it keeps Ionic's dark palette in step with the store. */
@Component({ tag: 'config-container' })
export class ConfigContainer {
  private disconnect: () => void;

  connectedCallback() {
    this.disconnect = connect(({ config }) => {
      document.documentElement.classList.toggle('ion-palette-dark', config.theme === 'dark');
    });
  }

  disconnectedCallback() {
    this.disconnect();
  }

  render() {
    return <Host hidden></Host>;
  }
}
