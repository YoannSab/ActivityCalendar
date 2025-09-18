import { Platform } from 'react-native';

// Initialize Firebase for React Native
if (Platform.OS !== 'web') {
  // For React Native, Firebase is auto-initialized through:
  // - google-services.json (Android)
  // - GoogleService-Info.plist (iOS)
  // The native SDKs handle the initialization automatically
  
  // Import React Native Firebase to ensure it's loaded
  import('@react-native-firebase/app').then(() => {
    console.log('React Native Firebase loaded successfully');
  }).catch((error) => {
    console.error('Error loading React Native Firebase:', error);
  });
}

export {};
