import React, { createContext, useState, useEffect } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../config/firebase';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // Listen for auth state changes (handles persistent sessions)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setIsAuthLoading(false);
    });

    return unsubscribe;
  }, []);

  // Helper: translate Firebase error codes to friendly messages
  const getErrorMessage = (errorCode) => {
    switch (errorCode) {
      case 'auth/email-already-in-use':
        return 'This email is already registered. Try signing in instead.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/weak-password':
        return 'Password must be at least 6 characters.';
      case 'auth/user-not-found':
        return 'No account found with this email.';
      case 'auth/wrong-password':
        return 'Incorrect password. Please try again.';
      case 'auth/invalid-credential':
        return 'Invalid email or password. Please try again.';
      case 'auth/too-many-requests':
        return 'Too many attempts. Please wait a moment and try again.';
      case 'auth/network-request-failed':
        return 'Network error. Check your connection and try again.';
      default:
        return 'Something went wrong. Please try again.';
    }
  };

  // Sign Up
  const signUp = async (email, password, displayName) => {
    try {
      setAuthError(null);
      setIsAuthLoading(true);
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);

      // Set the display name on the user profile
      if (displayName) {
        await updateProfile(userCredential.user, { displayName });
      }

      // Force refresh user object so displayName is reflected immediately
      setUser({ ...userCredential.user, displayName });
      return { success: true };
    } catch (error) {
      const message = getErrorMessage(error.code);
      setAuthError(message);
      return { success: false, error: message };
    } finally {
      setIsAuthLoading(false);
    }
  };

  // Sign In
  const signIn = async (email, password) => {
    try {
      setAuthError(null);
      setIsAuthLoading(true);
      await signInWithEmailAndPassword(auth, email, password);
      return { success: true };
    } catch (error) {
      const message = getErrorMessage(error.code);
      setAuthError(message);
      return { success: false, error: message };
    } finally {
      setIsAuthLoading(false);
    }
  };

  // Sign Out
  const signOutUser = async () => {
    try {
      await firebaseSignOut(auth);
      setUser(null);
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  // Clear any displayed error
  const clearError = () => setAuthError(null);

  const value = {
    user,
    isAuthenticated: !!user,
    isAuthLoading,
    authError,
    signUp,
    signIn,
    signOut: signOutUser,
    clearError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
