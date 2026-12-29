import { BrowserTracker } from '@snowplow/browser-tracker-core';
import { InQueueManager } from '../../src/in_queue';

const DOMAIN_USER_ID = '5f3c1b8e-6d2a-4c7e-9b41-2a8d0e7f6c13';
// This package's jest setup has no fetch or crypto
const stubFetch = jest.fn(() => Promise.resolve({ ok: true, status: 200 } as Response));
const nodeCrypto = require('crypto');
Object.defineProperty(global, 'crypto', {
  value: { getRandomValues: (buffer: Uint8Array) => nodeCrypto.randomFillSync(buffer) },
  configurable: true,
});

describe('sp.js newTracker initialDomainUserId option', () => {
  function getDomainUserId(queue: { push: (...args: any[]) => void }, trackerName: string) {
    let duid: string | undefined;
    queue.push([
      function (this: Record<string, BrowserTracker>) {
        duid = this[trackerName].getDomainUserId();
      },
    ]);
    return duid;
  }

  it('uses initialDomainUserId and writes it to the id cookie', () => {
    const queue = InQueueManager('snowplow', [
      // cookieSecure: false because the jsdom test page is served over http
      [
        'newTracker',
        'sp1',
        'collector.example.com',
        { initialDomainUserId: DOMAIN_USER_ID, cookieSecure: false, customFetch: stubFetch },
      ],
    ]);

    expect(getDomainUserId(queue, 'sp1')).toBe(DOMAIN_USER_ID);
    expect(document.cookie).toMatch(new RegExp(`_sp_id\\.[0-9a-f]{4}=${DOMAIN_USER_ID}\\.`));
  });

  it('ignores an invalid initialDomainUserId', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const queue = InQueueManager('snowplow', [
      [
        'newTracker',
        'sp2',
        'collector.example.com',
        { initialDomainUserId: 'not-a-uuid', cookieName: '_sp2_', cookieSecure: false, customFetch: stubFetch },
      ],
    ]);

    const duid = getDomainUserId(queue, 'sp2');
    expect(duid).not.toBe('not-a-uuid');
    expect(duid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('initialDomainUserId must be a UUID'));
    warn.mockRestore();
  });
});
