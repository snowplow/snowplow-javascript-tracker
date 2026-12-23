import { ClientSession, TrackerConfiguration } from '../../src';
import { createTracker } from '../helpers';

const UUID_REGEX = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const NIL_UUID = '00000000-0000-0000-0000-000000000000';
const ANONYMOUS: TrackerConfiguration = { anonymousTracking: { withSessionTracking: true } };

describe('Multiple trackers sharing the ID cookie, one with anonymous session tracking', () => {
  let cookies: Record<string, string>;

  beforeEach(() => {
    cookies = {};
    jest.spyOn(document, 'cookie', 'get').mockImplementation(() =>
      Object.entries(cookies)
        .map((cookie) => cookie.join('='))
        .join('; ')
    );
    jest.spyOn(document, 'cookie', 'set').mockImplementation((cookie) => {
      const [name, value] = cookie.split(';')[0].split('=');
      cookies[name] = value;
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  function newTestTracker(configuration?: TrackerConfiguration) {
    const events: { duid: unknown; userId: string }[] = [];
    const tracker = createTracker({
      ...configuration,
      contexts: { session: true },
      encodeBase64: false,
      plugins: [
        {
          afterTrack: ({ co, duid }) => {
            const session = JSON.parse(co as string).data.find((e: any) => e.schema.includes('client_session'));
            events.push({ duid, userId: session.data.userId });
          },
        },
      ],
    })!;
    return { tracker, events };
  }

  const userIdInCookie = () => cookies[Object.keys(cookies).find((name) => name.startsWith('_sp_id'))!].split('.')[0];

  it.each(['anonymous', 'non-anonymous'])('keeps a stable user ID when the %s tracker is created first', (first) => {
    const trackers = first === 'anonymous' ? [ANONYMOUS, undefined] : [undefined, ANONYMOUS];
    const created = trackers.map(newTestTracker);
    const [anonymous, identified] = first === 'anonymous' ? created : created.reverse();

    for (let i = 0; i < 3; i++) {
      anonymous.tracker.trackPageView();
      expect(userIdInCookie()).toBe('');
      identified.tracker.trackPageView();
    }

    const { userId } = identified.events[0];
    expect(userId).toMatch(UUID_REGEX);
    expect(identified.events).toEqual(Array(3).fill({ duid: userId, userId }));
    expect(anonymous.events).toEqual(Array(3).fill({ duid: undefined, userId: NIL_UUID }));

    anonymous.tracker.trackPageView();
    expect(identified.tracker.getDomainUserId()).toBe(userId);
    expect(identified.tracker.getDomainUserInfo()[1]).toBe(userId);
  });

  it('restores the last user ID read from the cookie rather than an older one', () => {
    const first = newTestTracker();
    const anonymous = newTestTracker(ANONYMOUS);
    const second = newTestTracker(); // finds a blank ID in the cookie, so stores a new one

    first.tracker.trackPageView();
    anonymous.tracker.trackPageView();
    first.tracker.trackPageView();

    const userId = second.tracker.getDomainUserId();
    expect(first.events.map((event) => event.userId)).toEqual([userId, userId]);
  });

  it('passes the user ID to onSessionUpdateCallback on a new session', () => {
    const sessions: ClientSession[] = [];
    const { tracker } = newTestTracker({ onSessionUpdateCallback: (session) => sessions.push(session) });
    const userId = tracker.getDomainUserId();
    newTestTracker(ANONYMOUS).tracker.trackPageView();

    tracker.newSession();

    expect(sessions.map((session) => session.userId)).toEqual([userId]);
  });

  it('still generates a new user ID when a tracker leaves anonymous tracking', () => {
    const { tracker } = newTestTracker();
    const userId = tracker.getDomainUserId();

    tracker.enableAnonymousTracking({ options: { withSessionTracking: true } });
    tracker.trackPageView();
    expect(tracker.getDomainUserId()).toBe('');

    tracker.disableAnonymousTracking();
    expect(tracker.getDomainUserId()).toMatch(UUID_REGEX);
    expect(tracker.getDomainUserId()).not.toEqual(userId);
  });
});
