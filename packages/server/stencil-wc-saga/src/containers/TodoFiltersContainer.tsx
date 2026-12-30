import { Component, State, h } from '@stencil/core';
import store from '../state';
import { setVisibilityFilter } from '../state/filters/filters.action';
import { Filter } from '../state/filters/filters.type';
import connect from '../utils/connect';

@Component({ tag: 'todo-filters-container' })
export class TodoFiltersContainer {
  @State() filtersData: Filter[];

  private disconnect: () => void;

  private events = {
    onTodoFilterUpdate: (filterId: string) => store.dispatch(setVisibilityFilter(filterId)),
  };

  connectedCallback() {
    this.disconnect = connect((state) => (this.filtersData = state.filters));
  }

  disconnectedCallback() {
    this.disconnect();
  }

  render() {
    return <app-todo-filters filtersData={this.filtersData} events={this.events}></app-todo-filters>;
  }
}
