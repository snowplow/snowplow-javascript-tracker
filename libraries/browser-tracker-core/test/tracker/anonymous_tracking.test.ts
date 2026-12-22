import { AnonymousTrackingOptions, AnonymousTrackingState } from '../../src';
import { createTracker } from '../helpers';

describe('getAnonymousTracking', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it.each<[string, AnonymousTrackingOptions | undefined, AnonymousTrackingState]>([
    ['omitted', undefined, false],
    ['false', false, false],
    ['true', true, { withSessionTracking: false, withServerAnonymisation: false }],
    ['an empty object', {}, { withSessionTracking: false, withServerAnonymisation: false }],
    [
      'withSessionTracking',
      { withSessionTracking: true },
      { withSessionTracking: true, withServerAnonymisation: false },
    ],
    [
      'withServerAnonymisation',
      { withServerAnonymisation: true },
      { withSessionTracking: false, withServerAnonymisation: true },
    ],
    [
      'both options',
      { withSessionTracking: true, withServerAnonymisation: true },
      { withSessionTracking: true, withServerAnonymisation: true },
    ],
  ])('reflects anonymousTracking set to %s at init', (_, anonymousTracking, expected) => {
    const tracker = createTracker({ anonymousTracking });

    expect(tracker?.getAnonymousTracking()).toEqual(expected);
  });

  it('reflects enableAnonymousTracking() with and without options', () => {
    const tracker = createTracker();

    tracker?.enableAnonymousTracking();
    expect(tracker?.getAnonymousTracking()).toEqual({ withSessionTracking: false, withServerAnonymisation: false });

    tracker?.enableAnonymousTracking({ options: { withSessionTracking: true, withServerAnonymisation: true } });
    expect(tracker?.getAnonymousTracking()).toEqual({ withSessionTracking: true, withServerAnonymisation: true });
  });

  it('reflects disableAnonymousTracking()', () => {
    const tracker = createTracker({ anonymousTracking: { withSessionTracking: true } });

    tracker?.disableAnonymousTracking();

    expect(tracker?.getAnonymousTracking()).toBe(false);
  });
});
