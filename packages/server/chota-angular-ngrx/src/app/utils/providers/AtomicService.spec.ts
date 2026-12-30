import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { AtomicService } from './AtomicService';
import { ATOMIC_CONTEXT } from '../atomicContext';
import { getTheme } from '../../state/config/config.selectors';

describe('AtomicService', () => {
  it('should select theme from store', (done) => {
    TestBed.configureTestingModule({
      providers: [
        { provide: ATOMIC_CONTEXT, useExisting: AtomicService },
        provideMockStore({
          selectors: [{ selector: getTheme, value: 'dark' }],
        }),
      ],
    });

    TestBed.inject(ATOMIC_CONTEXT).theme$.subscribe((theme) => {
      expect(theme).toBe('dark');
      done();
    });
  });

  it('should leave a component that is on its own with the light theme', (done) => {
    TestBed.inject(ATOMIC_CONTEXT).theme$.subscribe((theme) => {
      expect(theme).toBe('light');
      done();
    });
  });
});
