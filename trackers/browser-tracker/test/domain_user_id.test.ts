import { newTracker, setInitialDomainUserId, disableAnonymousTracking } from '../src';

describe('Browser Tracker API: #setInitialDomainUserId', () => {
  it('sets the domain user ID used when anonymous tracking is disabled on the named trackers', () => {
    const initialId = '7f8e6a1c-5b2d-4e3f-9a0b-1c2d3e4f5a6b';
    const tracker = newTracker('sp-initial-duid', '', { anonymousTracking: true, cookieName: '_sp_initial_duid_' });

    setInitialDomainUserId(initialId, ['sp-initial-duid']);
    disableAnonymousTracking(undefined, ['sp-initial-duid']);

    expect(tracker?.getDomainUserId()).toBe(initialId);
  });
});
