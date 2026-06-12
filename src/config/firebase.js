// Firebase JS SDK Configuration for Expense Tracker Pro
// Using Firebase JS SDK (works in Expo Go — no native builds needed)
import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: 'AIzaSyCeFpm4OMuyZl8YXihN7dWdK_ssnGBYqYw',
  authDomain: 'expensetracker-147b5.firebaseapp.com',
  projectId: 'expensetracker-147b5',
  storageBucket: 'expensetracker-147b5.firebasestorage.app',
  messagingSenderId: '271109424054',
  appId: '1:271109424054:web:0974a215aaab20363ff717',
  measurementId: 'G-KGYJZ60QJW',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth with AsyncStorage persistence (keeps user logged in across app restarts)
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export { app, auth };
