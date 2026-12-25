import type { ExpoConfig } from 'expo/config';

// The offline release removes internet permission and turns Android backup off.
// Development builds need internet to load code, so this applies only when RELEASE_PROFILE=offline.
const offline = process.env.RELEASE_PROFILE === 'offline';
// The live release (ages 14 and up, optional) keeps internet for the AI crew and nothing else.
const live = process.env.RELEASE_PROFILE === 'live';

const config: ExpoConfig = {
  name: 'Fillo Agent',
  slug: 'fillo-agent',
  version: '1.1.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  backgroundColor: '#FBF4E6',
  ios: { supportsTablet: true, bundleIdentifier: 'org.filloagent.app' },
  android: {
    // Never change the package name or the signing key: updates would not install over the old app.
    package: 'org.filloagent.app',
    // Raise this for every release.
    versionCode: 2,
    adaptiveIcon: {
      backgroundColor: '#17708A',
      foregroundImage: './assets/android-icon-foreground.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    allowBackup: false,
    ...((offline || live) && {
      blockedPermissions: [
        ...(offline ? ['android.permission.INTERNET'] : []),
        'android.permission.VIBRATE',
        'android.permission.ACCESS_NETWORK_STATE',
        'android.permission.ACCESS_WIFI_STATE',
        'android.permission.SYSTEM_ALERT_WINDOW',
        'android.permission.READ_EXTERNAL_STORAGE',
        'android.permission.WRITE_EXTERNAL_STORAGE',
      ],
    }),
  },
  plugins: ['expo-sqlite', 'expo-status-bar'],
};
export default config;
