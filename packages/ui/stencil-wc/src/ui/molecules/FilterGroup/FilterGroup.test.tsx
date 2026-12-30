import { describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { h, render } from '@stencil/vitest';
import './FilterGroup.component';

describe('<app-filter-group>', () => {
  it('marks the selected filter and emits the id of a clicked one', async () => {
    const onFilterClick = vi.fn();
    const filterItems = [
      { id: 'SHOW_ALL', label: 'All', selected: true },
      { id: 'SHOW_ACTIVE', label: 'Active', selected: false },
    ];
    await render(
      <app-filter-group filterItems={filterItems} onFilterClick={(e) => onFilterClick(e.detail)}></app-filter-group>,
    );
    await expect.element(page.getByRole('tab', { name: 'All' })).toEqualAttribute('aria-selected', 'true');
    // Ionic takes the click on <ion-segment-button>, around the text; `force` allows that.
    await page.getByText('Active').click({ force: true });
    expect(onFilterClick.mock.calls).toEqual([['SHOW_ACTIVE']]);
    await expect.element(page.getByRole('tab', { name: 'Active' })).toEqualAttribute('aria-selected', 'true');
  });

  it('works from the keyboard', async () => {
    const onFilterClick = vi.fn();
    const filterItems = ['All', 'Completed', 'Active'].map((label) => ({ id: label, label, selected: label === 'All' }));
    const { root } = await render(
      <app-filter-group filterItems={filterItems} onFilterClick={(e) => onFilterClick(e.detail)}></app-filter-group>,
    );
    await root.shadowRoot!.querySelector('ion-segment-button')!.setFocus();
    await userEvent.keyboard('{ArrowRight}{Enter}');
    expect(onFilterClick.mock.calls).toEqual([['Completed']]);
    await userEvent.keyboard('{ArrowRight}{ArrowLeft}{ArrowRight}{Enter}');
    expect(onFilterClick.mock.calls).toEqual([['Completed'], ['Active']]);
  });
});
