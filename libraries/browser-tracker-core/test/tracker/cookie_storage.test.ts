import { asyncCookieStorage, newCookieStorage, syncCookieStorage } from '../../src/tracker/cookie_storage';
import { CookieStore } from '../../src';
import { createTracker } from '../helpers';

test('cookieStorage sets, gets, and deletes value', () => {
  const cookieStorage = newCookieStorage();
  cookieStorage.setCookie('test', 'value');
  expect(cookieStorage.getCookie('test')).toBe('value');

  cookieStorage.deleteCookie('test');
  expect(cookieStorage.getCookie('test')).toBeFalsy();
});

test('cookieStorage sets value with ttl and clears cache after ttl', (done) => {
  const cookieStorage = newCookieStorage();
  const ttl = 1;
  cookieStorage.setCookie('test', 'value', ttl);

  expect(cookieStorage.getCookie('test')).toBe('value');

  setTimeout(() => {
    expect(cookieStorage.getCookie('test')).toBeFalsy();
    done();
  }, ttl * 1000 + 100);
});

test('cookieStorage sets value with path, domain, samesite, and secure', () => {
  const cookieStorage = newCookieStorage();
  const path = '/';
  const domain = 'example.com';
  const samesite = 'Strict';
  const secure = true;

  cookieStorage.setCookie('test', 'value', undefined, path, domain, samesite, secure);
  expect(cookieStorage.getCookie('test')).toBe('value');
});

test('cookieStorage sets value with synchronous cookie write', () => {
  const cookieStorage = syncCookieStorage;
  cookieStorage.setCookie('test', 'value');
  expect(cookieStorage.getCookie('test')).toBe('value');
});

test('asyncCookieStorage flushes pending cookies', () => {
  let cookieJar = '';

  jest.spyOn(document, 'cookie', 'set').mockImplementation((cookieValue) => {
    cookieJar = cookieValue;
  });

  asyncCookieStorage.setCookie('test', 'value');
  expect(cookieJar).toBe('');
  asyncCookieStorage.flush();
  expect(cookieJar).toBe('test=value');
});

test('writes the latest cookie value', (done) => {
  let cookieJar = '';

  jest.spyOn(document, 'cookie', 'set').mockImplementation((cookieValue) => {
    cookieJar = cookieValue;
  });

  for (let i = 0; i < 100; i++) {
    asyncCookieStorage.setCookie('test', `value${i}`);
  }
  setTimeout(() => {
    expect(cookieJar).toBe('test=value99');
    done();
  }, 100);
});

describe('cookieStore option', () => {
  let cookieJar: string;

  beforeEach(() => {
    cookieJar = '';
    jest.spyOn(document, 'cookie', 'set').mockImplementation((cookieValue) => {
      cookieJar += cookieValue + ';';
    });
    jest.spyOn(document, 'cookie', 'get').mockImplementation(() => cookieJar);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const renaming = (store: CookieStore): CookieStore => ({
    get: (name) => store.get(`renamed${name}`),
    set: (name, value, attributes) => store.set(`renamed${name}`, value, attributes),
    delete: (name, attributes) => store.delete(`renamed${name}`, attributes),
  });

  test('the tracker writes its cookies through the wrapper', () => {
    createTracker({ cookieStore: renaming });

    expect(cookieJar).toContain('renamed_sp_id.');
    expect(cookieJar).toContain('renamed_sp_ses.');
    expect(cookieJar).not.toMatch(/(^|;\s*)_sp_id\./);
  });

  test('the tracker deletes its cookies through the wrapper', () => {
    const deleted: string[] = [];
    const tracker = createTracker({
      cookieStore: (store) => ({
        ...store,
        delete: (name, attributes) => {
          deleted.push(name);
          store.delete(name, attributes);
        },
      }),
    });

    tracker?.clearUserData();

    expect(deleted).toEqual(
      expect.arrayContaining([expect.stringMatching(/^_sp_id\./), expect.stringMatching(/^_sp_ses\./)])
    );
  });

  test('a new session cookie is still written synchronously with async cookie writes', () => {
    jest.useFakeTimers();
    const tracker = createTracker({ cookieStore: renaming }, undefined, false);

    expect(cookieJar).toContain('renamed_sp_ses.');
    tracker?.newSession();
    expect(cookieJar).toContain(tracker?.getDomainUserInfo().slice(1).join('.'));
    jest.useRealTimers();
  });

  test('falls back to the built-in store when the wrapper throws', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    createTracker({
      cookieStore: () => ({
        get: () => {
          throw new Error('boom');
        },
        set: () => {
          throw new Error('boom');
        },
        delete: () => {
          throw new Error('boom');
        },
      }),
    });

    expect(cookieJar).toMatch(/(^|;\s*)_sp_id\./);
    expect(cookieJar).toMatch(/(^|;\s*)_sp_ses\./);
    expect(warn).toHaveBeenCalledTimes(1);
  });
});
