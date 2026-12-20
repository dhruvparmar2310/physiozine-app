# PhysioZine Mobile App

React Native application built with Expo and Expo Router.

This guide explains how to install the project, run it locally, create an Android APK, create an iOS IPA for registered devices, and optionally distribute the iOS app through TestFlight without publishing it as a public App Store app.

> **Important iOS limitation:** An `.ipa` file cannot be installed by every iPhone user just because it is hosted on a website. Direct website installation uses Apple's Ad Hoc distribution and only works on iPhones/iPads registered in the app's provisioning profile. Wider iOS beta distribution should use TestFlight. Neither method requires making the app publicly available on the App Store, but both require a paid Apple Developer Program membership.

---

## 1. Project details

| Setting | Current project value |
|---|---|
| App name | PhysioZine |
| Expo slug | `physiozine-app` |
| Expo SDK | 58 |
| React Native | 0.88.2 |
| Android application ID | `in.co.physiozine.app` |
| iOS bundle identifier | `in.co.physiozine.app` |
| App version | `1.0.0` |
| EAS project ID | Already configured in `app.json` |
| Expo owner | `dhan.parmar` |

The existing Android package name, iOS bundle identifier, app assets, routes, and application code are retained. Do not change the Android package name or iOS bundle identifier after distributing the app unless you intentionally want to create a different app identity.

## 2. Requirements

- A MacBook (your M2 MacBook Air is suitable).
- Node.js **22.13.0 or newer in the Node 22 line**, or Node 24.3.0 or newer. The installed Expo package declares these Node engine requirements.
- npm (included with Node.js).
- An Expo account with access to this project's EAS project.
- An Apple Developer Program membership for iOS Ad Hoc distribution or TestFlight.
- An iPhone/iPad for real-device testing.

You do **not** need to install Android Studio or Xcode to use EAS cloud builds. EAS builds the app on Expo's cloud infrastructure. Xcode may still be useful for advanced local iOS debugging.

Check your installed versions:

```bash
node -v
npm -v
```

If Node is older than the required version, install a supported Node version from [https://nodejs.org/](https://nodejs.org/) and reopen Terminal.

## 3. Open the project and install dependencies

Open Terminal and move into the project folder (replace the example path with your actual folder path):

```bash
cd /path/to/physiozine-app
```

Install the exact dependencies recorded in `package-lock.json`:

```bash
npm ci
```

If `npm ci` reports that the lock file and `package.json` do not match, stop and resolve that mismatch rather than deleting the lock file blindly.

Check Expo dependencies and project health:

```bash
npx expo install --check
npx expo-doctor
```

Resolve any reported dependency or configuration problems before creating release builds. Do not run `npx expo install --fix` automatically without reviewing the changes it proposes.

## 4. Run the app locally (existing start commands)

The original project start commands are retained in `package.json`.

Start the Expo development server with the existing clean-cache command:

```bash
npx expo start -c
```

You can also use the existing npm scripts:

```bash
npm run start
npm run android
npm run ios
npm run web
```

- `npm run start` starts the Expo development server.
- `npm run android` attempts to open an Android target. It requires a connected Android device or a configured emulator.
- `npm run ios` attempts to open an iOS target. It requires a compatible iOS Simulator on macOS or a connected/configured iOS device.
- `npm run web` starts the web version.

These are **development commands**, not commands for generating APK or IPA release files.

## 5. Install and log in to EAS CLI

Install EAS CLI globally:

```bash
npm install -g eas-cli
```

Check that it is available:

```bash
eas --version
```

Log in using the Expo account that owns or has access to the configured project:

```bash
eas login
```

Verify the logged-in account:

```bash
eas whoami
```

The current `app.json` already contains the EAS project ID and Expo owner. Keep those values as they are. If EAS reports that you do not have access to the project, sign in with the correct Expo account or ask the project owner to grant access. Do not create a new EAS project unless you intentionally want to move this app to a different project.

The `eas.json` file in this project defines two build profiles:

- `preview`: creates an installable Android APK and an iOS Ad Hoc IPA for registered devices.
- `testflight`: creates an iOS App Store Connect build intended for TestFlight, not a public App Store release.

## 6. Build the Android APK

This creates an APK that Android users can download and install directly without Google Play Store.

From the project root, run:

```bash
eas build --platform android --profile preview

or
eas build --platform android --profile preview --clear-cache
```

On the first build, EAS may ask to create or configure Android signing credentials. Choose the option to **generate a new Android keystore** if this app has never had a release keystore. Allow EAS to manage and securely store the credentials.

Keep the same Android keystore for future updates to this app. Do not delete or replace it casually: Android uses the signing key to verify updates to an already-installed app.

Wait for the cloud build to finish. EAS will show a build URL. Open it and download the generated `.apk` file from the build details page. You can also find the build under your project in the [Expo dashboard](https://expo.dev/).

### Install and test the APK

1. Transfer the APK to an Android phone or open its download URL on the phone.
2. Download the APK.
3. If Android asks, allow the browser or file manager to install unknown apps.
4. Open the APK and install PhysioZine.
5. Test login, content loading, profile features, images, navigation, and any device permissions on a real phone.

Android may show a security warning because the app was installed outside Google Play. Users must choose to allow installation from that source.

## 7. Build an iOS IPA for your registered iPhones/iPads (Ad Hoc)

Use this route if you specifically want an `.ipa` file and want to distribute it from your own website to a known, limited set of iOS devices.

### Requirements for Ad Hoc iOS distribution

- Active Apple Developer Program membership (paid annual membership).
- Access to the Apple Developer account that will sign the app.
- The UDID of every iPhone/iPad that should be allowed to install the app.
- Each device must be registered and included in the provisioning profile used for the build.

An IPA built with Ad Hoc signing will **not** install on arbitrary iPhones. Registering a device after a build does not add it to an already-created IPA; create a new build after adding devices.

### Step 7.1: Register iOS devices

From the project root, run:

```bash
eas device:create
```

Follow the prompts. EAS provides a registration link or QR code. Open that link on the iPhone/iPad you want to register and follow Apple's device-registration steps. Repeat for every device that needs access.

### Step 7.2: Create the iOS IPA

After registering the devices, run:

```bash
eas build --platform ios --profile preview
```

On the first iOS build, EAS will ask about Apple credentials and signing. Sign in with the Apple Developer account and allow EAS to create/manage the required distribution certificate and Ad Hoc provisioning profile when prompted.

If EAS asks which distribution method to use for the internal build, use **Ad Hoc** (not Enterprise, unless your organization genuinely qualifies for Apple's Enterprise Program and the app is only for its employees).

Wait for the build to finish. Open the EAS build page and download the `.ipa` file.

### Step 7.3: Install the Ad Hoc IPA

The easiest first test is to use the installation link shown on the EAS internal build page, opened on a registered iPhone/iPad.

If you want to host the IPA on your own website, iOS over-the-air installation requires more than a plain `.ipa` download link. You need a valid HTTPS-hosted installation manifest (`manifest.plist`) that points to the IPA, and an installation link using Apple's `itms-services` URL scheme. The device must still be registered in the Ad Hoc provisioning profile. Test the full installation flow on a registered device before announcing it on your website.

Do not present a normal `.ipa` file download button as if it works like an Android APK button for all iPhones.

## 8. Alternative for a wider iOS audience: TestFlight

If you want people to install PhysioZine on their iPhones without collecting and registering every device UDID, use TestFlight. This does **not** require publishing the app as a public App Store listing, but it does require an Apple Developer Program membership and App Store Connect setup.

### Step 8.1: Prepare App Store Connect

1. Enroll in the [Apple Developer Program](https://developer.apple.com/programs/).
2. Sign in to [App Store Connect](https://appstoreconnect.apple.com/).
3. Create a new app record using the existing bundle identifier `in.co.physiozine.app`.
4. Complete the required app information.

Creating an App Store Connect record and uploading a build for TestFlight does not by itself make the app publicly available on the App Store.

### Step 8.2: Build for TestFlight

From the project root, run:

```bash
eas build --platform ios --profile testflight
```

Follow EAS prompts for Apple signing credentials. This profile uses store distribution for App Store Connect/TestFlight; it is not the Ad Hoc IPA profile.

### Step 8.3: Upload the build to App Store Connect

After the build succeeds, upload it with:

```bash
eas submit --platform ios --latest
```

Follow the prompts to connect the correct App Store Connect app and credentials. Alternatively, use the submission option from the EAS dashboard.

### Step 8.4: Invite testers

1. Open the app record in App Store Connect.
2. Open the TestFlight section.
3. Wait for Apple processing to finish.
4. Add internal testers or configure external testing.
5. Share the TestFlight invitation or public testing link with your website visitors.

External testing may require Apple's TestFlight beta app review. TestFlight users install Apple's TestFlight app first, then install PhysioZine through the invitation.

## 9. Build both platforms

Once the required credentials and iOS device registrations are ready, you can start both Ad Hoc/internal builds with one command:

```bash
eas build --platform all --profile preview
```

This creates:

- Android: `.apk` for direct installation.
- iOS: Ad Hoc `.ipa` for devices registered before the build.

If you are using TestFlight for iOS instead, build Android and iOS separately:

```bash
eas build --platform android --profile preview
eas build --platform ios --profile testflight
```

Then upload the iOS TestFlight build:

```bash
eas submit --platform ios --latest
```

## 10. Host the files on your website

### Android

Upload the APK to your website's public downloads directory or a file-hosting service. For example, if your website is a Next.js project, a file placed at `public/downloads/physiozine.apk` is served at:

```text
https://your-domain.com/downloads/physiozine.apk
```

Use the real domain and exact file name from your deployment. Make sure your hosting provider permits APK files and supports the file size and download traffic. For larger downloads, object storage/CDN hosting such as Cloudflare R2 or Amazon S3 may be more suitable.

### iOS Ad Hoc

You may host the IPA and its installation manifest on HTTPS storage, but the installation link must use the `itms-services` scheme and the target iPhone/iPad must be registered in the Ad Hoc profile. A plain `.ipa` link is not a universal iOS installation link. Keep the EAS internal installation URL as the simplest option while testing.

### iOS TestFlight

For a broad audience, put the TestFlight invitation/public testing URL on your website instead of offering an IPA download. TestFlight handles the iOS installation flow.

## 11. Updating the app later

### Android APK update

1. Make your code changes.
2. Increase the app version in `app.json` when appropriate.
3. Build a new APK:

   ```bash
   eas build --platform android --profile preview
   ```

4. Upload the new APK to your website, replacing the previous download.
5. Users install the update. Keep the same Android application ID and signing keystore so Android recognizes it as an update to the existing app.

### iOS Ad Hoc update

1. Make your code changes.
2. Increase `ios.buildNumber` in `app.json` for the next iOS build.
3. Register any new devices before building.
4. Create a new Ad Hoc IPA:

   ```bash
   eas build --platform ios --profile preview
   ```

5. Update the hosted IPA and its manifest/install link. Existing registered devices can install the new build.

### iOS TestFlight update

Increase the iOS build number, then run:

```bash
eas build --platform ios --profile testflight
eas submit --platform ios --latest
```

After processing, distribute the new build through TestFlight.

### JavaScript-only OTA updates (optional)

Expo OTA updates are not configured in this project currently. Do not run `eas update` until `expo-updates`, runtime version, update URL, and EAS Update channels have been configured and tested. OTA updates cannot replace native binary changes such as native dependencies, permissions, or native configuration. Those changes require a new native build.

## 12. Useful EAS commands

```bash
# Confirm the logged-in Expo account
eas whoami

# View EAS project information
eas project:info

# Build Android APK
eas build --platform android --profile preview

# Build iOS Ad Hoc IPA for registered devices
eas build --platform ios --profile preview

# Build iOS for TestFlight
eas build --platform ios --profile testflight

# Submit the latest iOS build to App Store Connect for TestFlight
eas submit --platform ios --latest

# Register another iPhone/iPad for Ad Hoc distribution
eas device:create

# Inspect/manage signing credentials
eas credentials
```

## 13. Troubleshooting

### EAS says you do not have access to the project

Run `eas whoami`. Log in with the Expo account that owns the project or ask the owner to grant your account access. The EAS project ID is already present in `app.json`; do not replace it with a random ID.

### Node version or package installation errors

Check `node -v`. This project's installed Expo package requires Node `^22.13.0`, `^24.3.0`, `^26.0.0`, or `>=27.0.0`. Use a supported Node version and reinstall dependencies with `npm ci`.

### Android build asks for a keystore

For the first release build, let EAS generate a new keystore and store it securely. Keep using that same keystore for every future APK update.

### iOS build asks for Apple credentials

Ad Hoc and TestFlight distribution require a paid Apple Developer Program membership. Confirm that the Apple account is enrolled and that you have permission to manage certificates, identifiers, and profiles for the app.

### iOS app installs on one iPhone but not another

The second device may not be registered in the Ad Hoc provisioning profile. Register it using `eas device:create`, then create a new Ad Hoc build that includes it.

### A new APK will not install as an update

Confirm that the package ID is still `in.co.physiozine.app` and that the APK is signed with the same Android keystore as the installed version. If the signing key changes, Android may reject the update; users may need to uninstall the old app, which removes its local app data.

---

## Official documentation

- [Expo EAS Build: Create your first build](https://docs.expo.dev/build/setup/)
- [Expo: Internal distribution](https://docs.expo.dev/build/internal-distribution/)
- [Expo: Build APKs for Android](https://docs.expo.dev/build-reference/apk/)
- [Expo: Configure eas.json](https://docs.expo.dev/build/eas-json/)
- [Expo: Internal distribution tutorial](https://docs.expo.dev/tutorial/eas/internal-distribution-builds/)
- [Apple Developer Program](https://developer.apple.com/programs/)
- [Apple: TestFlight distribution](https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview/)

