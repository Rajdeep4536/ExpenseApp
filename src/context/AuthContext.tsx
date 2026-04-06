import React, { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import { FirebaseAuthTypes } from '@react-native-firebase/auth';
import auth from '@react-native-firebase/auth';
import {
    subscribeToAuthState,
    createUserDocument,
    signOutUser,
} from '../services/authService';
import { teardownPushNotifications } from '../services/notificationService';
import { resetExpenseStore } from '../store/expenseStore';

interface AuthContextType {
    user: FirebaseAuthTypes.User | null;
    loading: boolean;
    isAuthLoading: boolean;
    error: string;
    otpLoading: boolean;

    // Auth methods
    loginWithEmail: (email: string, password: string) => Promise<void>;
    signupWithEmail: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [authLoading, setAuthLoading] = useState(false);

    // Listen to auth state changes on app startup
    useEffect(() => {
        const unsubscribe = subscribeToAuthState((authUser) => {
            setUser(authUser);
            setLoading(false);
            if (authUser) {
                setError('');
            } else {
                resetExpenseStore();
            }
        });

        return unsubscribe;
    }, []);

    const loginWithEmail = useCallback(async (email: string, password: string) => {
        try {
            setError('');
            setAuthLoading(true);

            if (!email.trim()) {
                throw new Error('Please enter your email');
            }
            if (!password.trim()) {
                throw new Error('Please enter your password');
            }

            // Sign in with email and password
            await auth().signInWithEmailAndPassword(email, password);
            setAuthLoading(false);
        } catch (err: any) {
            setAuthLoading(false);
            let errorMessage = 'Login failed. Please try again.';

            if (err.code === 'auth/user-not-found') {
                errorMessage = 'No account found with this email. Please sign up.';
            } else if (err.code === 'auth/wrong-password') {
                errorMessage = 'Incorrect password. Please try again.';
            } else if (err.code === 'auth/invalid-email') {
                errorMessage = 'Invalid email address.';
            } else if (err.code === 'auth/user-disabled') {
                errorMessage = 'This account has been disabled.';
            }

            setError(errorMessage);
            throw new Error(errorMessage);
        }
    }, []);

    const signupWithEmail = useCallback(async (email: string, password: string) => {
        try {
            setError('');
            setAuthLoading(true);

            if (!email.trim()) {
                throw new Error('Please enter your email');
            }
            if (!password.trim()) {
                throw new Error('Please enter a password');
            }
            if (password.length < 6) {
                throw new Error('Password must be at least 6 characters');
            }

            // Create new user
            const userCredential = await auth().createUserWithEmailAndPassword(email, password);

            // Create user document in Firestore
            if (userCredential.user.uid) {
                await createUserDocument(userCredential.user.uid, email);
            }

            setAuthLoading(false);
        } catch (err: any) {
            setAuthLoading(false);
            let errorMessage = 'Signup failed. Please try again.';

            if (err.code === 'auth/email-already-in-use') {
                errorMessage = 'This email is already registered. Please login instead.';
            } else if (err.code === 'auth/invalid-email') {
                errorMessage = 'Invalid email address.';
            } else if (err.code === 'auth/weak-password') {
                errorMessage = 'Password is too weak. Use at least 6 characters.';
            }

            setError(errorMessage);
            throw new Error(errorMessage);
        }
    }, []);

    const logout = useCallback(async () => {
        try {
            setError('');
            const uid = auth().currentUser?.uid;
            if (uid) {
                await teardownPushNotifications(uid);
            }
            await signOutUser();
        } catch (err: any) {
            setError(err.message || 'Failed to logout');
            throw err;
        }
    }, []);

    const clearError = useCallback(() => {
        setError('');
    }, []);

    const value: AuthContextType = useMemo(() => ({
        user,
        loading,
        isAuthLoading: loading,
        error,
        otpLoading: authLoading,
        loginWithEmail,
        signupWithEmail,
        logout,
        clearError,
    }), [user, loading, error, authLoading, loginWithEmail, signupWithEmail, logout, clearError]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook to use auth context
 */
export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
