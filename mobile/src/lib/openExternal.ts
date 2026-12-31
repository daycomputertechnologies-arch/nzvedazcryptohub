import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

export async function openExternal(url: string): Promise<void> {
  if (/^https?:\/\//i.test(url)) {
    try {
      await WebBrowser.openBrowserAsync(url);
      return;
    } catch {
      // Fall through to the system handler.
    }
  }
  try {
    await Linking.openURL(url);
  } catch {
    // Ignore unsupported/invalid URLs.
  }
}
