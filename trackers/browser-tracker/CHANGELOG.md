# Change Log - @snowplow/browser-tracker

This log was last generated on Thu, 17 Dec 2026 12:48:38 GMT and should not be manually modified.

## 4.12.0
Thu, 17 Dec 2026 12:48:38 GMT

_Version update only_

## 4.11.0
Wed, 16 Dec 2026 12:24:24 GMT

### Updates

- Add experimental cookieStore option to wrap how the tracker reads, writes and deletes its cookies

## 4.10.3
Sat, 07 Nov 2026 08:41:31 GMT

_Version update only_

## 4.10.2
Wed, 09 Sep 2026 11:40:39 GMT

_Version update only_

## 4.10.1
Wed, 19 Aug 2026 14:26:05 GMT

_Version update only_

## 4.10.0
Mon, 27 Jul 2026 13:52:14 GMT

_Version update only_

## 4.9.0
Tue, 21 Jul 2026 14:53:08 GMT

### Updates

- Add getDomainSessionId method

## 4.8.4
Thu, 02 Jul 2026 10:07:52 GMT

_Version update only_

## 4.8.3
Tue, 30 Jun 2026 14:22:03 GMT

### Updates

- Update uuid to v11 and remove closure-compiler from the build pipeline

## 4.8.2
Wed, 17 Jun 2026 12:30:12 GMT

_Version update only_

## 4.8.1
Wed, 13 May 2026 09:26:05 GMT

_Version update only_

## 4.8.0
Tue, 28 Apr 2026 07:56:22 GMT

### Updates

- Add opt-in activity metrics tracking with activity_metrics entity

## 4.7.0
Wed, 01 Apr 2026 12:59:29 GMT

_Version update only_

## 4.6.9
Mon, 16 Mar 2026 15:43:06 GMT

_Version update only_

## 4.6.8
Tue, 28 Oct 2025 09:46:42 GMT

_Version update only_

## 4.6.7
Tue, 07 Oct 2025 14:53:36 GMT

_Version update only_

## 4.6.6
Tue, 26 Aug 2025 08:42:28 GMT

_Version update only_

## 4.6.5
Wed, 25 Jun 2025 21:16:46 GMT

_Version update only_

## 4.6.4
Wed, 25 Jun 2025 12:08:50 GMT

_Version update only_

## 4.6.3
Thu, 29 May 2025 19:52:07 GMT

_Version update only_

## 4.6.2
Tue, 20 May 2025 07:39:05 GMT

_Version update only_

## 4.6.1
Tue, 06 May 2025 13:10:51 GMT

_Version update only_

## 4.6.0
Thu, 01 May 2025 09:58:59 GMT

_Version update only_

## 4.5.0
Fri, 04 Apr 2025 09:21:23 GMT

_Version update only_

## 4.4.0
Thu, 20 Mar 2025 12:14:34 GMT

_Version update only_

## 4.3.1
Tue, 21 Jan 2025 11:09:42 GMT

_Version update only_

## 4.3.0
Mon, 20 Jan 2025 11:45:13 GMT

_Version update only_

## 4.2.0
Mon, 13 Jan 2025 08:30:05 GMT

_Version update only_

## 4.1.0
Thu, 28 Nov 2024 10:57:30 GMT

_Version update only_

## 4.0.4
Thu, 21 Nov 2024 09:06:36 GMT

_Version update only_

## 4.0.3
Wed, 20 Nov 2024 09:30:31 GMT

_Version update only_

## 4.0.2
Mon, 11 Nov 2024 15:46:34 GMT

_Version update only_

## 4.0.1
Fri, 01 Nov 2024 10:35:07 GMT

_Version update only_

## 4.0.0
Mon, 28 Oct 2024 11:48:53 GMT

### Updates

- Add support for named global context
- Fix newTracker typing to accurately return null or undefined (fix #1167)
- Fix newTracker typing for better understanding of arguments
- Make cookie writes async by default to improve tracker performance (#1340)
- Add an emitter and event store interface in the tracker core to be used both by the browser and node trackers and use fetch for making requests
- Add a filter function to plugins to filter out events so that they are not tracked (#1326)

## 3.24.6
Mon, 28 Oct 2024 10:23:28 GMT

_Version update only_

## 3.24.5
Fri, 25 Oct 2024 08:53:04 GMT

_Version update only_

## 3.24.4
Thu, 26 Sep 2024 06:10:22 GMT

_Version update only_

## 3.24.3
Tue, 03 Sep 2024 08:15:14 GMT

### Updates

- Upgrade supported Node.JS versions in build to 18 - 20 and upgrade rush

## 3.24.2
Wed, 24 Jul 2024 08:59:00 GMT

### Updates

- Fix API docs CI action and update it's dependencies

## 3.24.1
Tue, 02 Jul 2024 07:08:17 GMT

_Version update only_

## 3.24.0
Tue, 25 Jun 2024 08:31:05 GMT

### Updates

- Add an option to generate the page view ID according to changes in the page URL to account for events tracked before page views in SPAs (#1307 and #1125)
- Expose MediaEventType

## 3.23.1
Tue, 04 Jun 2024 13:34:45 GMT

_Version update only_

## 3.23.0
Thu, 28 Mar 2024 11:28:45 GMT

_Version update only_

## 3.22.1
Wed, 13 Mar 2024 08:39:48 GMT

_Version update only_

## 3.22.0
Fri, 08 Mar 2024 08:13:04 GMT

_Version update only_

## 3.21.0
Mon, 29 Jan 2024 08:34:06 GMT

_Version update only_

## 3.20.0
Mon, 15 Jan 2024 14:41:16 GMT

### Updates

- Add new useExtendedCrossDomainLinker option

## 3.19.0
Thu, 14 Dec 2023 10:45:23 GMT

### Updates

- Update API docs for callbacks

## 3.18.0
Mon, 04 Dec 2023 13:44:02 GMT

_Version update only_

## 3.17.0
Tue, 14 Nov 2023 17:58:26 GMT

### Updates

- Add CommonEventProperties type argument
- Update API docs with retryFailedRequests
- Add retryFailedRequests

## 3.16.0
Mon, 16 Oct 2023 14:58:08 GMT

_Version update only_

## 3.15.0
Mon, 28 Aug 2023 14:25:14 GMT

### Updates

- Add idService option

## 3.14.0
Thu, 10 Aug 2023 13:56:44 GMT

### Updates

- Allow disabling activity tracking actions with disableActivityTracking and disableActivityTrackingCallback APIs

## 3.13.1
Thu, 29 Jun 2023 14:20:06 GMT

_Version update only_

## 3.13.0
Tue, 20 Jun 2023 07:44:23 GMT

_Version update only_

## 3.12.1
Thu, 15 Jun 2023 10:05:37 GMT

_Version update only_

## 3.12.0
Mon, 05 Jun 2023 11:51:22 GMT

_Version update only_

## 3.11.0
Wed, 24 May 2023 15:56:17 GMT

### Updates

- Add onSessionUpdate callback configuration option

## 3.10.1
Fri, 12 May 2023 06:59:31 GMT

_Version update only_

## 3.10.0
Thu, 11 May 2023 08:29:15 GMT

_Version update only_

## 3.9.0
Thu, 30 Mar 2023 13:46:56 GMT

### Updates

- Add tracker.getTabId() API.

## 3.8.0
Tue, 03 Jan 2023 15:36:33 GMT

_Version update only_

## 3.7.0
Mon, 31 Oct 2022 06:26:28 GMT

_Version update only_

## 3.6.0
Thu, 15 Sep 2022 07:55:20 GMT

### Updates

- Fix newTracker built-in context typing

## 3.5.0
Fri, 10 Jun 2022 18:57:46 GMT

### Updates

- Add client session context entity (#1077)
- Add a customizable set of failure HTTP status codes for which collector requests should not be retried (#1079)

## 3.4.0
Thu, 07 Apr 2022 11:56:26 GMT

### Updates

- Bump dependencies (#1067)
- Add configurable max GET request size in bytes attribute (#449)

## 3.3.1
Wed, 23 Feb 2022 19:27:40 GMT

_Version update only_

## 3.3.0
Mon, 31 Jan 2022 15:58:10 GMT

_Version update only_

## 3.2.3
Tue, 18 Jan 2022 16:23:52 GMT

### Updates

- Bump Copyright to 2022 (#1040)

## 3.2.2
Fri, 14 Jan 2022 10:17:59 GMT

_Version update only_

## 3.2.1
Wed, 12 Jan 2022 09:50:29 GMT

_Version update only_

## 3.2.0
Tue, 11 Jan 2022 12:53:22 GMT

### Updates

- Add support for custom headers (#1010)
- Allow alternative Access-Control-Allow-Credentials values (#808)

## 3.1.6
Tue, 19 Oct 2021 09:17:22 GMT

### Updates

- Fix failing build on ARM Macs (#1012)

## 3.1.5
Fri, 01 Oct 2021 08:09:21 GMT

_Version update only_

## 3.1.4
Tue, 21 Sep 2021 14:59:36 GMT

_Version update only_

## 3.1.3
Mon, 23 Aug 2021 10:13:18 GMT

_Version update only_

## 3.1.2
Mon, 16 Aug 2021 12:59:59 GMT

### Updates

- Fix undefined argument regression in setUserId and setOptOutCookie (#991)
- Update READMEs with correct Node requirements (#994)

## 3.1.1
Wed, 04 Aug 2021 10:12:25 GMT

### Updates

- Automate api-extractor on release (#972)
- Bump tslib to 2.3.0 (#986)
- Bump typescript to 4.3.5 (#987)
- Switch from @wessberg/rollup-plugin-ts to rollup-plugin-ts (#988)

## 3.1.0
Fri, 14 May 2021 10:45:32 GMT

### Updates

- Clear in memory identifiers in clearUserData() (#968)
- Allow stateStorageStrategy to be changed on enableAnonymousTracking (#969)

## 3.0.3
Wed, 21 Apr 2021 12:35:06 GMT

_Version update only_

## 3.0.2
Thu, 15 Apr 2021 21:07:39 GMT

_Version update only_

## 3.0.1
Wed, 14 Apr 2021 16:30:05 GMT

### Updates

- Mark packages as sideEffect: false (#951)
- Add unit tests to plugin track* functions (#954)

## 3.0.0
Wed, 31 Mar 2021 14:46:47 GMT

### Updates

- Allow plugins to be dynamically loaded when using tracker (#918)
- Remove forceSecureTracker and forceUnsecureTracker properties (#913)
- Bump rollup to 2.41 (#916)
- Remove module level references to window and document (close #928)
- Ensure browser-tracker API methods catch exceptions (#919)
- Introduce TSDoc comments and extract interfaces where appropriate (#906)
- Bump major version to v3 and update READMEs (#904)
- Improve Core API for module bundlers which support treeshaking (#903)
- Rename @snowplow/browser-core to @snowplow/browser-tracker-core (#901)
- Publish lite version of sp.js (#900)
- Ensure correct 3-Clause BSD License notices are being used (#316)
- Improve API for module bundlers which support treeshaking (#899)
- Bump rush to 5.39 (#895)
- Port to TypeScript (#72)
- Make sp.js build process modular (#450)
- Create @snowplow/browser-tracker package for npm distribution (#541)
- Split auto contexts into plugins (#880)
- Add rush to manage monorepo (#883)
- Add ES Module builds (#882)
- Cleanup deprecated methods (#557)
- Update publishing process for rush (#907)
- Change white and black lists to allow and deny lists (#908)
- Create rush change files for major version 3 release (#909)
- Improve event flushing options and remove pageUnloadTimer (#719)

