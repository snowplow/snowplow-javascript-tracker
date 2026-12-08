import { LOG, Payload } from '@snowplow/tracker-core';
import { TrackerConfiguration } from '../../src';
import { createTestIdCookie, createTracker } from '../helpers';

const SUPPLIED_ID = '5f3c1b8e-6d2a-4c7e-9b41-2a8d0e7f6c13';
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

function getCookie(name: string) {
  const match = document.cookie.match(new RegExp('(^|;)\\s*' + name.replace(/\./g, '\\.') + '=([^;]*)'));
  return match ? decodeURIComponent(match[2]) : undefined;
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

describe('domainUserId tracker configuration', () => {
  let warnSpy: jest.SpyInstance;

  beforeEach(() => {
    clearCookies();
    localStorage.clear();
    warnSpy = jest.spyOn(LOG, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    warnSpy.mockRestore();
  });

  it('uses the supplied ID and writes it to _sp_id when no cookie exists', () => {
    const { tracker, payloads } = trackerWithPayloads({ domainUserId: SUPPLIED_ID });

    expect(tracker.getDomainUserId()).toBe(SUPPLIED_ID);
    expect(storedDomainUserId(getCookie(tracker.getCookieName('id')))).toBe(SUPPLIED_ID);

    tracker.trackPageView();
    expect(payloads[0].duid).toBe(SUPPLIED_ID);
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it('keeps the existing ID and ignores the supplied one when the _sp_id cookie exists', () => {
    document.cookie = createTestIdCookie({ domainUserId: EXISTING_ID, sessionId: 'ses', visitCount: 3 });

    const { tracker, payloads } = trackerWithPayloads({ domainUserId: SUPPLIED_ID });

    expect(tracker.getDomainUserId()).toBe(EXISTING_ID);
    expect(storedDomainUserId(getCookie(tracker.getCookieName('id')))).toBe(EXISTING_ID);

    tracker.trackPageView();
    expect(payloads[0].duid).toBe(EXISTING_ID);
  });

  it('adopts the supplied ID when the cookie exists but holds no domain user ID', () => {
    // E.g. written by an earlier visit with anonymous session tracking
    document.cookie = createTestIdCookie({ domainUserId: '', sessionId: 'ses' });

    const { tracker } = trackerWithPayloads({ domainUserId: SUPPLIED_ID });

    expect(tracker.getDomainUserId()).toBe(SUPPLIED_ID);
  });

  it('generates a random ID and logs a warning when the supplied ID is not a UUID', () => {
    const { tracker, payloads } = trackerWithPayloads({ domainUserId: 'not-a-uuid' });

    const duid = tracker.getDomainUserId();
    expect(duid).not.toBe('not-a-uuid');
    expect(duid).toMatch(UUID_REGEX);
    expect(warnSpy).toHaveBeenCalledTimes(1);

    tracker.trackPageView();
    expect(payloads[0].duid).toBe(duid);
  });

  it('stores the supplied ID in local storage with the localStorage strategy', () => {
    const { tracker } = trackerWithPayloads({ domainUserId: SUPPLIED_ID, stateStorageStrategy: 'localStorage' });

    expect(tracker.getDomainUserId()).toBe(SUPPLIED_ID);
    expect(storedDomainUserId(localStorage.getItem(tracker.getCookieName('id')))).toBe(SUPPLIED_ID);
    expect(getCookie(tracker.getCookieName('id'))).toBeUndefined();
  });

  it('does not store the supplied ID with stateStorageStrategy none, like a generated ID', () => {
    const { tracker, payloads } = trackerWithPayloads({ domainUserId: SUPPLIED_ID, stateStorageStrategy: 'none' });
    const { tracker: control, payloads: controlPayloads } = trackerWithPayloads({ stateStorageStrategy: 'none' });

    tracker.trackPageView();
    control.trackPageView();

    expect(getCookie(tracker.getCookieName('id'))).toBeUndefined();
    expect(localStorage.getItem(tracker.getCookieName('id'))).toBeNull();
    // With no state storage the tracker sends no duid at all, supplied or generated
    expect(payloads[0].duid).toBeUndefined();
    expect(controlPayloads[0].duid).toBeUndefined();
  });

  it('does not use or store the supplied ID while anonymous tracking is enabled, and adopts it once disabled', () => {
    const { tracker, payloads } = trackerWithPayloads({ domainUserId: SUPPLIED_ID, anonymousTracking: true });

    tracker.trackPageView();
    expect(payloads[0].duid).toBeFalsy();
    expect(getCookie(tracker.getCookieName('id'))).toBeUndefined();

    tracker.disableAnonymousTracking();

    expect(tracker.getDomainUserId()).toBe(SUPPLIED_ID);
    expect(storedDomainUserId(getCookie(tracker.getCookieName('id')))).toBe(SUPPLIED_ID);
    tracker.trackPageView();
    expect(payloads[1].duid).toBe(SUPPLIED_ID);
  });

  it('does not store the supplied ID with anonymous session tracking, and adopts it once disabled', () => {
    const { tracker, payloads } = trackerWithPayloads({
      domainUserId: SUPPLIED_ID,
      anonymousTracking: { withSessionTracking: true },
    });

    tracker.trackPageView();
    expect(payloads[0].duid).toBeFalsy();
    const anonymousCookie = getCookie(tracker.getCookieName('id'));
    expect(anonymousCookie).toBeDefined();
    expect(anonymousCookie).not.toContain(SUPPLIED_ID);

    tracker.disableAnonymousTracking();

    expect(tracker.getDomainUserId()).toBe(SUPPLIED_ID);
    tracker.trackPageView();
    expect(payloads[1].duid).toBe(SUPPLIED_ID);
    // Session continues across the switch
    expect(payloads[1].sid).toBe(payloads[0].sid);
  });

  it('does not bring the supplied ID back after clearUserData', () => {
    const { tracker, payloads } = trackerWithPayloads({ domainUserId: SUPPLIED_ID, anonymousTracking: true });

    tracker.clearUserData();
    tracker.disableAnonymousTracking();
    tracker.trackPageView();

    expect(tracker.getDomainUserId()).not.toBe(SUPPLIED_ID);
    expect(payloads[0].duid).not.toBe(SUPPLIED_ID);
    expect(payloads[0].duid).toMatch(UUID_REGEX);
  });

  it('generates a new random ID when user data is cleared after adopting the supplied ID', () => {
    const { tracker, payloads } = trackerWithPayloads({ domainUserId: SUPPLIED_ID });

    tracker.clearUserData();
    tracker.trackPageView();

    expect(payloads[0].duid).not.toBe(SUPPLIED_ID);
    expect(payloads[0].duid).toMatch(UUID_REGEX);
  });
});
