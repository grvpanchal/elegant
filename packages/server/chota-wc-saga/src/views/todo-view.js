import { LitElement, html } from 'lit';

import '../ui/templates/Layout/app-layout.js';

import '../containers/ConfigContainer.js';
import '../containers/SiteHeaderContainer.js';
import '../containers/TodoListContainer.js';
import '../containers/TodoFiltersContainer.js';

class TodoView extends LitElement {
  render() {
    return html`
      <app-layout>
        <config-container></config-container>
        <site-header-container></site-header-container>
        <todo-list-container></todo-list-container>
        <todo-filters-container></todo-filters-container>
      </app-layout>
    `;
  }

  createRenderRoot() {
    return this;
  }
}

customElements.define('todo-view', TodoView);
