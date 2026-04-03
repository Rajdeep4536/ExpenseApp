import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

/**
 * Firebase is automatically initialized by the google-services plugin
 * No need to manually call initializeApp() when using google-services.json
 */
console.log('Firebase modules imported successfully');

/**
 * Export Firebase modules for use in the app
 */
export { auth, firestore };

/**
 * Get current user
 */
export const getCurrentUser = () => {
  return auth().currentUser;
};

/**
 * Subscribe to auth state changes
 */
export const onAuthStateChanged = (callback: (user: any) => void) => {
  return auth().onAuthStateChanged(callback);
};

/**
 * Sign out user
 */
export const signOut = async () => {
  return auth().signOut();
};
