import { html } from "lit";
import "./app-filter-group";

export default {
  title: "Molecules/FilterGroup",
  render: (args) => html`<app-filter-group .filterItems=${args.filterItems} @onFilterClick=${args.onFilterClick}></app-filter-group>`,
};

export const Default = {
  args: {
    filterItems: [
      {
        id: '1',
        label: 'abc',
        selected: false,
      },
      {
        id: '2',
        label: 'xyz',
        selected: false,
      },
      {
        id: '3',
        label: 'pqr',
        selected: true,
      },
    ],
    onFilterClick: (e) => console.log(e.detail),
  },
};
