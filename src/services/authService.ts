import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { DEFAULT_NOTIFICATION_SETTINGS, getProfileNameFromUser } from '../utils/profile';

/**
 * Create user document in Firestore after successful authentication
 */
export const createUserDocument = async (
    userId: string,
    email: string
): Promise<void> => {
    try {
        const userRef = firestore().collection('users').doc(userId);

        // Check if user already exists
        const userSnapshot = await userRef.get();

        if (!userSnapshot.exists) {
            await userRef.set(
                {
                    avatarUrl: '',
                    email,
                    name: getProfileNameFromUser({ displayName: null, email }),
                    notifications: DEFAULT_NOTIFICATION_SETTINGS,
                    phone: '',
                    monthlyBudgetLimit: 50_000,
                    createdAt: firestore.FieldValue.serverTimestamp(),
                    updatedAt: firestore.FieldValue.serverTimestamp(),
                },
                { merge: true },
            );
        }
    } catch (error) {
        console.error('Error creating user document:', error);
        // Don't throw - let the user proceed even if Firestore write fails
        console.warn('User document creation failed, but authentication succeeded');
    }
};

/**
 * Get current user
 */
export const getCurrentUser = () => {
    return auth().currentUser;
};

/**
 * Subscribe to auth state changes
 */
export const subscribeToAuthState = (callback: (user: FirebaseAuthTypes.User | null) => void) => {
    return auth().onAuthStateChanged(callback);
};

/**
 * Send password reset email (Firebase Auth — no extra cost).
 */
export const sendPasswordResetEmailToAddress = async (email: string): Promise<void> => {
  const trimmed = email.trim();

  if (!trimmed) {
    throw new Error('missing-email');
  }

  await auth().sendPasswordResetEmail(trimmed);
};

/**
 * Sign out user
 */
export const signOutUser = async (): Promise<void> => {
    try {
        await auth().signOut();
    } catch (error) {
        console.error('Error signing out:', error);
        throw error;
    }
};

