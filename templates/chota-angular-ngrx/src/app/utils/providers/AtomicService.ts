import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { AppState } from '../../state/index';
import { getTheme } from '../../state/config/config.selectors';
import { AtomicContext } from '../atomicContext';

@Injectable({ providedIn: 'root' })
export class AtomicService implements AtomicContext {
  theme$: Observable<string>;

  constructor(store: Store<AppState>) {
    this.theme$ = store.select(getTheme);
  }
}
