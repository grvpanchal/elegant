import { describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { h, render } from '@stencil/vitest';
import '../../molecules/FilterGroup/FilterGroup.component';
import '../../skeletons/Skeleton/Skeleton.component';
import './TodoFilters.component';

describe('<app-todo-filters>', () => {
  it('passes the clicked filter to its event', async () => {
    const events = { onTodoFilterUpdate: vi.fn() };
    const filtersData = [
      { id: 'SHOW_ALL', label: 'All', selected: true },
      { id: 'SHOW_ACTIVE', label: 'Active', selected: false },
    ];
    await render(<app-todo-filters filtersData={filtersData} events={events}></app-todo-filters>);
    // Ionic takes the click on <ion-segment-button>, around the text; `force` allows that.
    await page.getByText('Active').click({ force: true });
    expect(events.onTodoFilterUpdate.mock.calls).toEqual([['SHOW_ACTIVE']]);
  });

  it('draws skeletons while loading', async () => {
    const { root } = await render(
      <app-todo-filters isContentLoading={true} events={{ onTodoFilterUpdate: () => {} }}></app-todo-filters>,
    );
    expect(root.shadowRoot!.querySelectorAll('app-skeleton')).toHaveLength(3);
  });
});
