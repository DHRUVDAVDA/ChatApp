# ChatApp — Saturday Hike Group Chat

Offline-first React Native (Expo) group chat demo built with TypeScript, Expo Router, `lucide-react-native`, `react-native-svg`, `@react-native-async-storage/async-storage`, and `@react-native-community/datetimepicker`.

## Features

- **Branded Launch Splash (`ChatApp`)**: Holds until local chat state is hydrated from `AsyncStorage`.
- **Seeded Group Conversation**: Opens into **Saturday hike 🥾 (6 members)** with sample text messages, a quoted reply, an interactive poll (`Start time Saturday?`), and an offline SVG trail preview (`Ridge Loop · 7.2 mi`).
- **Messaging & Autoscroll**: Validates against empty messages, clears input after sending, and scrolls to the newest message.
- **Quoted Replies**: Trigger via swipe-right on any message, the inline reply button, or long-press; includes a cancelable preview banner above the composer and tap-to-scroll on quoted cards.
- **Interactive Polls**: Vote and switch votes while open, view proportional bars, per-option counts, voter dots, total participation, and closed state. Create new polls with an optional native time picker (`+` -> **Create Poll**) that automatically closes and disables voting once the close time passes.
- **Offline Persistence & Reset**: Messages, quoted replies, poll votes, and poll statuses persist locally via `AsyncStorage`, with a **Reset demo data** action inside the Group Info modal (`i`).

## Required Versions & Tools

- **Node.js**: `>= 22.13.0` (LTS recommended, matching `expo@~58.1.4` engine requirements)
- **Package Manager**: `npm` or `yarn`
- **Expo SDK**: `~58.1.4` (`react-native` `0.88.2`, `react` `19.3.0`, `typescript` `~6.0.3`)
- **For Android APK builds**:
  - **Cloud build**: Expo account + EAS CLI (`npx eas-cli@latest`)
  - **Local Gradle build (optional)**: Android SDK & JDK 17

## Setup & Run Locally

```bash
# Install dependencies
npm install
# or: yarn install

# Start Expo dev server
npx expo start

# Run directly on connected Android device / emulator
npx expo start --android

# Run typecheck and lint
npm run typecheck
npm run lint
```

## Build an Installable Android APK

### Option 1: EAS Build (Cloud APK)

`eas.json` is configured with `"buildType": "apk"` on both `preview` and `production` profiles.

```bash
# Log in to your Expo account
npx eas-cli@latest login

# Build the installable Android APK
npx eas-cli@latest build -p android --profile preview
```

Once the build finishes, download the `.apk` from the EAS build link and install it on an Android device.

### Option 2: Local Native Android Release APK

If you want to compile the release APK locally with Gradle (without EAS cloud):

```bash
# Generate native android/ project
npx expo prebuild --platform android

# Build release APK
cd android
./gradlew assembleRelease
```

The generated APK will be at:
`android/app/build/outputs/apk/release/app-release.apk`

> Note: Keep `ios/` and `android/` out of version control if using Continuous Native Generation (CNG), or configure signing before distributing outside local testing.

## Test Notes & Submission Checklist

Run these checks on the installed APK on a physical Android device before final handover:

- [ ] **Offline / Airplane Mode**: Enable Airplane Mode and confirm sending messages, quoted replies, poll creation/voting, route preview, and typing indicator work with no errors.
- [ ] **Sending & Autoscroll**: Send a text message, verify empty whitespace is rejected, input clears, and the list scrolls to the bottom.
- [ ] **Quoted Replies**: Swipe right (or long-press / tap reply) on a message, verify preview above composer, send reply, and tap the quoted card to jump to the original message.
- [ ] **Interactive Poll & Close Time**: Vote and change vote on `"Start time Saturday?"`, create a poll with a close time via the time picker, and confirm it locks and displays `Closed` once the time passes.
- [ ] **Persistence & Reset**: Force-close and reopen the app to verify saved messages and poll votes restore; verify **Reset demo data** in Group Info restores the initial sample state.
- [ ] **Screenshots**: Capture 4 running-app screenshots (full chat, poll before/after voting, quoted reply, newly sent message + route/typing indicator) for the final submission folder.

### Known Differences / Notes

- The header omits the non-functional call icon so all visible controls are functional offline.
- `"Jonah is typing..."` displays for 2 seconds on launch and can be re-triggered locally via the three-dots (`...`) button in the composer when the input is empty.
