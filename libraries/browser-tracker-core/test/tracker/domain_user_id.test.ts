import { LOG, Payload } from '@snowplow/tracker-core';
import { TrackerConfiguration, cookie } from '../../src';
import { createTestIdCookie, createTracker } from '../helpers';

const DOMAIN_USER_ID = '5f3c1b8e-6d2a-4c7e-9b41-2a8d0e7f6c13';
const EXISTING_ID = '0b9e4a2c-1f7d-4e3b-8a6c-5d2e9f1a7b40';
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function clearCookies() {
  document.cookie.split(';').forEach((c) => {
    const name = c.split('=')[0].trim();
    if (name) {
      document.cookie = `${name}=; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/`;
      document.cookie = `${name}=; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/; Domain=snowplow-js-tracker.local`;
    }
  });
}

function storedDomainUserId(cookieValue?: string | null) {
  return cookieValue ? cookieValue.split('.')[0] : undefined;
}

function trackerWithPayloads(configuration: TrackerConfiguration = {}) {
  const payloads: Payload[] = [];
  const tracker = createTracker({
    ...configuration,
    plugins: [{ afterTrack: (payload) => payloads.push(payload) }],
  })!;
  return { tracker, payloads };
}

describe('initialDomainUserId tracker configuration', () => {
  let warnSpy: jest.SpyInstance;

  beforeEach(() => {
    clearCookies();
    localStorage.clear();
    warnSpy = jest.spyOn(LOG, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    warnSpy.mockRestore();
  });

  it('uses initialDomainUserId and writes it to the id cookie when it has none', () => {
    const { tracker, payloads } = trackerWithPayloads({ initialDomainUserId: DOMAIN_USER_ID });

    expect(tracker.getDomainUserId()).toBe(DOMAIN_USER_ID);
    expect(storedDomainUserId(cookie(tracker.getCookieName('id')))).toBe(DOMAIN_USER_ID);

    tracker.trackPageView();
    expect(payloads[0].duid).toBe(DOMAIN_USER_ID);
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it('keeps the existing ID and ignores initialDomainUserId when the id cookie has one', () => {
    document.cookie = createTestIdCookie({ domainUserId: EXISTING_ID, sessionId: 'ses', visitCount: 3 });

    const { tracker, payloads } = trackerWithPayloads({ initialDomainUserId: DOMAIN_USER_ID });

    expect(tracker.getDomainUserId()).toBe(EXISTING_ID);
    expect(storedDomainUserId(cookie(tracker.getCookieName('id')))).toBe(EXISTING_ID);

    tracker.trackPageView();
    expect(payloads[0].duid).toBe(EXISTING_ID);
  });

  it('uses initialDomainUserId when the id cookie has an empty domain user ID', () => {
    // E.g. written by an earlier visit with anonymous session tracking
    document.cookie = createTestIdCookie({ domainUserId: '', sessionId: 'ses' });

    const { tracker } = trackerWithPayloads({ initialDomainUserId: DOMAIN_USER_ID });

    expect(tracker.getDomainUserId()).toBe(DOMAIN_USER_ID);
  });

  it('generates a random ID and logs a warning when initialDomainUserId is not a UUID', () => {
    const { tracker, payloads } = trackerWithPayloads({ initialDomainUserId: 'not-a-uuid' });

    const duid = tracker.getDomainUserId();
    expect(duid).not.toBe('not-a-uuid');
    expect(duid).toMatch(UUID_REGEX);
    expect(warnSpy).toHaveBeenCalledTimes(1);

    tracker.trackPageView();
    expect(payloads[0].duid).toBe(duid);
  });

  it('stores initialDomainUserId in local storage with the localStorage strategy', () => {
    const { tracker } = trackerWithPayloads({
      initialDomainUserId: DOMAIN_USER_ID,
      stateStorageStrategy: 'localStorage',
    });

    expect(tracker.getDomainUserId()).toBe(DOMAIN_USER_ID);
    expect(storedDomainUserId(localStorage.getItem(tracker.getCookieName('id')))).toBe(DOMAIN_USER_ID);
    expect(cookie(tracker.getCookieName('id'))).toBe('');
  });

  it('does not store initialDomainUserId with stateStorageStrategy none, like a generated ID', () => {
    const { tracker, payloads } = trackerWithPayloads({
      initialDomainUserId: DOMAIN_USER_ID,
      stateStorageStrategy: 'none',
    });
    const { tracker: control, payloads: controlPayloads } = trackerWithPayloads({ stateStorageStrategy: 'none' });

    tracker.trackPageView();
    control.trackPageView();

    expect(cookie(tracker.getCookieName('id'))).toBe('');
    expect(localStorage.getItem(tracker.getCookieName('id'))).toBeNull();
    // With no state storage the tracker sends no duid at all, configured or generated
    expect(payloads[0].duid).toBeUndefined();
    expect(controlPayloads[0].duid).toBeUndefined();
  });

  it('does not use or store initialDomainUserId while anonymous tracking is enabled, and uses it once disabled', () => {
    const { tracker, payloads } = trackerWithPayloads({ initialDomainUserId: DOMAIN_USER_ID, anonymousTracking: true });

    tracker.trackPageView();
    expect(payloads[0].duid).toBeFalsy();
    expect(cookie(tracker.getCookieName('id'))).toBe('');

    tracker.disableAnonymousTracking();

    expect(tracker.getDomainUserId()).toBe(DOMAIN_USER_ID);
    expect(storedDomainUserId(cookie(tracker.getCookieName('id')))).toBe(DOMAIN_USER_ID);
    tracker.trackPageView();
    expect(payloads[1].duid).toBe(DOMAIN_USER_ID);
  });

  it('does not store initialDomainUserId with anonymous session tracking, and uses it once disabled', () => {
    const { tracker, payloads } = trackerWithPayloads({
      initialDomainUserId: DOMAIN_USER_ID,
      anonymousTracking: { withSessionTracking: true },
    });

    tracker.trackPageView();
    expect(payloads[0].duid).toBeFalsy();
    const anonymousCookie = cookie(tracker.getCookieName('id'));
    expect(anonymousCookie).toBeTruthy();
    expect(anonymousCookie).not.toContain(DOMAIN_USER_ID);

    tracker.disableAnonymousTracking();

    expect(tracker.getDomainUserId()).toBe(DOMAIN_USER_ID);
    tracker.trackPageView();
    expect(payloads[1].duid).toBe(DOMAIN_USER_ID);
    // Session continues across the switch
    expect(payloads[1].sid).toBe(payloads[0].sid);
  });

  it('does not bring initialDomainUserId back after clearUserData', () => {
    const { tracker, payloads } = trackerWithPayloads({ initialDomainUserId: DOMAIN_USER_ID, anonymousTracking: true });

    tracker.clearUserData();
    tracker.disableAnonymousTracking();
    tracker.trackPageView();

    expect(tracker.getDomainUserId()).not.toBe(DOMAIN_USER_ID);
    expect(payloads[0].duid).not.toBe(DOMAIN_USER_ID);
    expect(payloads[0].duid).toMatch(UUID_REGEX);
  });

  it('generates a new random ID when user data is cleared after using initialDomainUserId', () => {
    const { tracker, payloads } = trackerWithPayloads({ initialDomainUserId: DOMAIN_USER_ID });

    tracker.clearUserData();
    tracker.trackPageView();

    expect(payloads[0].duid).not.toBe(DOMAIN_USER_ID);
    expect(payloads[0].duid).toMatch(UUID_REGEX);
  });
});

describe('setInitialDomainUserId', () => {
  let warnSpy: jest.SpyInstance;

  beforeEach(() => {
    clearCookies();
    localStorage.clear();
    warnSpy = jest.spyOn(LOG, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    warnSpy.mockRestore();
  });

  function storedState() {
    return document.cookie + JSON.stringify({ ...localStorage });
  }

  describe('when not called', () => {
    it('stores and sends no ID while anonymous, and generates one when disabled', () => {
      const { tracker, payloads } = trackerWithPayloads({ anonymousTracking: true });

      tracker.trackPageView();
      expect(payloads[0].duid).toBeFalsy();
      expect(cookie(tracker.getCookieName('id'))).toBe('');

      tracker.disableAnonymousTracking();

      expect(tracker.getDomainUserId()).toMatch(UUID_REGEX);
    });

    it('keeps the stored ID of a returning visitor when disabled', () => {
      document.cookie = createTestIdCookie({ domainUserId: EXISTING_ID, sessionId: 'ses', visitCount: 3 });
      const { tracker, payloads } = trackerWithPayloads({ anonymousTracking: true });

      tracker.disableAnonymousTracking();
      tracker.trackPageView();

      expect(payloads[0].duid).toBe(EXISTING_ID);
    });
  });

  describe('when called', () => {
    it.each<[string, TrackerConfiguration['anonymousTracking']]>([
      ['anonymous tracking', true],
      ['anonymous session tracking', { withSessionTracking: true }],
    ])('neither stores nor sends the ID with %s, and uses it when disabled', (_, anonymousTracking) => {
      const { tracker, payloads } = trackerWithPayloads({ anonymousTracking });

      tracker.setInitialDomainUserId(DOMAIN_USER_ID);
      tracker.trackPageView();
      expect(JSON.stringify(payloads[0])).not.toContain(DOMAIN_USER_ID);
      expect(storedState()).not.toContain(DOMAIN_USER_ID);

      tracker.disableAnonymousTracking();
      tracker.trackPageView();

      expect(payloads[1].duid).toBe(DOMAIN_USER_ID);
      expect(storedDomainUserId(cookie(tracker.getCookieName('id')))).toBe(DOMAIN_USER_ID);
    });

    it('keeps the stored ID of a returning visitor when disabled', () => {
      document.cookie = createTestIdCookie({ domainUserId: EXISTING_ID, sessionId: 'ses', visitCount: 3 });
      const { tracker, payloads } = trackerWithPayloads({ anonymousTracking: true });

      tracker.setInitialDomainUserId(DOMAIN_USER_ID);
      tracker.disableAnonymousTracking();
      tracker.trackPageView();

      expect(payloads[0].duid).toBe(EXISTING_ID);
    });

    it('drops the ID on clearUserData', () => {
      const { tracker, payloads } = trackerWithPayloads({ anonymousTracking: true });

      tracker.setInitialDomainUserId(DOMAIN_USER_ID);
      tracker.clearUserData();
      tracker.disableAnonymousTracking();
      tracker.trackPageView();

      expect(payloads[0].duid).not.toBe(DOMAIN_USER_ID);
      expect(payloads[0].duid).toMatch(UUID_REGEX);
    });

    it('uses a new ID set after consent is withdrawn and user data cleared', () => {
      const { tracker, payloads } = trackerWithPayloads({ anonymousTracking: true });

      tracker.setInitialDomainUserId(EXISTING_ID);
      tracker.disableAnonymousTracking();
      tracker.enableAnonymousTracking();
      tracker.clearUserData();
      tracker.setInitialDomainUserId(DOMAIN_USER_ID);
      tracker.disableAnonymousTracking();
      tracker.trackPageView();

      expect(payloads[0].duid).toBe(DOMAIN_USER_ID);
    });

    it('uses an ID set after user data is cleared and then consent withdrawn', () => {
      const { tracker, payloads } = trackerWithPayloads();

      tracker.clearUserData();
      tracker.enableAnonymousTracking();
      tracker.setInitialDomainUserId(DOMAIN_USER_ID);
      tracker.disableAnonymousTracking();
      tracker.trackPageView();

      expect(payloads[0].duid).toBe(DOMAIN_USER_ID);
      expect(storedDomainUserId(cookie(tracker.getCookieName('id')))).toBe(DOMAIN_USER_ID);
    });

    it('keeps an ID already given as the initialDomainUserId option', () => {
      const { tracker, payloads } = trackerWithPayloads({ initialDomainUserId: EXISTING_ID, anonymousTracking: true });

      tracker.setInitialDomainUserId(DOMAIN_USER_ID);
      tracker.disableAnonymousTracking();
      tracker.trackPageView();

      expect(payloads[0].duid).toBe(EXISTING_ID);
      expect(warnSpy).toHaveBeenCalledTimes(1);
    });

    it('does not log a warning when the same ID is set again', () => {
      const { tracker } = trackerWithPayloads({ anonymousTracking: true });

      tracker.setInitialDomainUserId(DOMAIN_USER_ID);
      tracker.setInitialDomainUserId(DOMAIN_USER_ID);

      expect(warnSpy).not.toHaveBeenCalled();
    });

    it('ignores an ID that is not a UUID and logs a warning', () => {
      const { tracker, payloads } = trackerWithPayloads({ anonymousTracking: true });

      tracker.setInitialDomainUserId('not-a-uuid');
      tracker.disableAnonymousTracking();
      tracker.trackPageView();

      expect(payloads[0].duid).toMatch(UUID_REGEX);
      expect(warnSpy).toHaveBeenCalledTimes(1);
    });
  });
});
