import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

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
            await userRef.set({
                email,
                createdAt: firestore.FieldValue.serverTimestamp(),
                updatedAt: firestore.FieldValue.serverTimestamp(),
            });
            console.log('User document created in Firestore');
        } else {
            console.log('User document already exists');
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
 * Sign out user
 */
export const signOutUser = async (): Promise<void> => {
    try {
        await auth().signOut();
        console.log('User signed out successfully');
    } catch (error) {
        console.error('Error signing out:', error);
        throw error;
    }
};

/**
 * Get user's email from auth
 */
export const getUserEmail = (): string | null => {
    const user = getCurrentUser();
    return user?.email || null;
};
