import { Component, Prop, h } from '@stencil/core';
import { Filter } from '../../molecules/FilterGroup/FilterGroup.type';
import { TodoFiltersEvents } from './TodoFilters.type';

@Component({
  tag: 'app-todo-filters',
  styleUrl: 'TodoFilters.style.css',
  shadow: true,
})
export class AppTodoFilters {
  @Prop() filtersData: Filter[] = [];
  @Prop() isContentLoading = false;
  @Prop() events!: TodoFiltersEvents;

  render() {
    if (this.isContentLoading) {
      return (
        <div class="loading">
          <app-skeleton height="24px"></app-skeleton>
          <app-skeleton height="24px"></app-skeleton>
          <app-skeleton height="24px"></app-skeleton>
        </div>
      );
    }
    return (
      <app-filter-group
        filterItems={this.filtersData}
        onFilterClick={(e) => this.events.onTodoFilterUpdate(e.detail)}
      ></app-filter-group>
    );
  }
}
