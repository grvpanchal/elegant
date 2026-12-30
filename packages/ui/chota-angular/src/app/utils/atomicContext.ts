import { InjectionToken } from '@angular/core';
import { Observable, of } from 'rxjs';

/** What a component may ask the app for without knowing the app. */
export interface AtomicContext {
  theme$: Observable<string>;
}

/** The app provides AtomicService, which reads the store. Without it, as in a story, the theme is light. */
export const ATOMIC_CONTEXT = new InjectionToken<AtomicContext>('AtomicContext', {
  providedIn: 'root',
  factory: () => ({ theme$: of('light') }),
});
