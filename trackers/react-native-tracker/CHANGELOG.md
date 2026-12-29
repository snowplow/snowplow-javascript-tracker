# Change Log - @snowplow/react-native-tracker

This log was last generated on Thu, 17 Dec 2026 12:48:38 GMT and should not be manually modified.

## 4.12.0
Thu, 17 Dec 2026 12:48:38 GMT

_Version update only_

## 4.11.0
Wed, 16 Dec 2026 12:24:24 GMT

_Version update only_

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

_Version update only_

## 4.8.4
Thu, 02 Jul 2026 10:07:52 GMT

### Updates

- Widen react-native-get-random-values peer dependency range to allow v2.0.0 for React Native 0.81+ compatibility

## 4.8.3
Tue, 30 Jun 2026 14:22:03 GMT

### Updates

- Update uuid to v11 and remove closure-compiler from the build pipeline

## 4.8.2
Wed, 17 Jun 2026 12:30:12 GMT

### Updates

- Emit .d.ts files with .js extensions for nodenext type resolution by upgrading react-native-builder-bob to 0.42.1

## 4.8.1
Wed, 13 May 2026 09:26:05 GMT

### Patches

- Widen @react-native-async-storage/async-storage peer dependency range to ^2.0.0 to support React Native 0.80

## 4.8.0
Tue, 28 Apr 2026 07:56:22 GMT

_Version update only_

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

### Updates

- Add TypeScript definitions to "package.json" for "react-native-tracker"

## 4.6.6
Tue, 26 Aug 2025 08:42:28 GMT

### Updates

- Make mobile_context values more consistent with v2 tracker
- Extract WebViewMessageHandler type to fix API documentation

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

### Updates

- Allow configuring a custom event store in React Native tracker (close #1413)

## 4.4.0
Thu, 20 Mar 2025 12:14:34 GMT

### Updates

- Add react-native-get-random-values as a peer dependency in the React Native tracker (close #1409)

## 4.3.1
Tue, 21 Jan 2025 11:09:42 GMT

_Version update only_

## 4.3.0
Mon, 20 Jan 2025 11:45:13 GMT

_Version update only_

## 4.2.0
Mon, 13 Jan 2025 08:30:05 GMT

### Updates

- Add new tracker for React Native
- Add app install, foreground and background event and application entity tracking (#1396)
- Add a platform context plugin to the React Native tracker to track device information (#1395)
- Add internal session plugin to the React Native tracker (#1388)
- Add deep link tracking to the React Native tracker
- Round resolution in mobile context to avoid validation failures on Android
- Add screen tracking plugin and add support for browser plugins (#1394)
- Add WebView tracker integration to the React Native tracker (#1399)

