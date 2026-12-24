import { Component, Event, EventEmitter, Prop, h } from '@stencil/core';
import { Filter } from '../../../state/filters/filters.type';
import '../../../utils/ionic';

@Component({
  tag: 'app-filter-group',
  styleUrl: 'FilterGroup.style.css',
  shadow: true,
})
export class AppFilterGroup {
  @Prop() filterItems: Filter[] = [];

  @Event({ bubbles: false, composed: false }) filterClick: EventEmitter<string>;

  // <ion-segment> looks for the focused button in document.activeElement, which
  // cannot see into a shadow root: Enter and Space would throw, and the arrows
  // would go to the first button. So these keys stop here. The browser turns
  // Enter and Space on a button into a click, and the arrows move from here.
  private handleKeyDown = (e: KeyboardEvent) => {
    if (!['ArrowRight', 'ArrowLeft', 'Enter', ' '].includes(e.key)) return;
    e.stopPropagation();
    if (!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    const button = e.target as HTMLIonSegmentButtonElement;
    const isNext = (e.key === 'ArrowRight') !== (document.dir === 'rtl');
    const sibling = isNext ? button.nextElementSibling : button.previousElementSibling;
    (sibling as HTMLIonSegmentButtonElement | null)?.setFocus();
  };

  render() {
    return (
      <ion-segment
        aria-label="Filter todos"
        value={this.filterItems.find(({ selected }) => selected)?.id}
        onKeyDownCapture={this.handleKeyDown}
        onIonChange={(e) => this.filterClick.emit(String(e.detail.value))}
      >
        {this.filterItems.map(({ id, label }) => (
          <ion-segment-button key={id} value={id}>
            <ion-label>{label}</ion-label>
          </ion-segment-button>
        ))}
      </ion-segment>
    );
  }
}
