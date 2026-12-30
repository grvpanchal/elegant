import { Component, h } from '@stencil/core';

@Component({ tag: 'todo-page' })
export class TodoPage {
  render() {
    return (
      <app-layout>
        <config-container></config-container>
        <site-header-container slot="header"></site-header-container>
        <todo-list-container></todo-list-container>
        <todo-filters-container></todo-filters-container>
      </app-layout>
    );
  }
}
