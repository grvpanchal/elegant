import { Component, State, h } from '@stencil/core';
import store from '../state';
import { updateConfig } from '../state/config/config.actions';
import { ConfigState } from '../state/config/config.type';
import connect from '../utils/connect';

@Component({ tag: 'site-header-container' })
export class SiteHeaderContainer {
  @State() config: ConfigState;

  private disconnect: () => void;

  private events = {
    onThemeChangeClick: () =>
      store.dispatch(updateConfig({ theme: this.config.theme === 'light' ? 'dark' : 'light' })),
  };

  connectedCallback() {
    this.disconnect = connect((state) => (this.config = state.config));
  }

  disconnectedCallback() {
    this.disconnect();
  }

  render() {
    const { name, theme } = this.config;
    return <app-site-header headerData={{ brandName: name, theme }} events={this.events}></app-site-header>;
  }
}
