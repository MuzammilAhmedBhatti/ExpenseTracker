import React, { useContext } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { AuthContext } from '../context/AuthContext';
import { ExpenseContext } from '../context/ExpenseContext';
import { COLORS } from '../utils/theme';

// Import Tab Navigator
import TabNavigator from './TabNavigator';

// Import Screens
import SplashScreen from '../screens/SplashScreen';
import AddExpenseScreen from '../screens/AddExpenseScreen';
import EditExpenseScreen from '../screens/EditExpenseScreen';
import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';

const Stack = createStackNavigator();

// Auth loading screen with gradient background
const AuthLoadingScreen = () => (
  <LinearGradient
    colors={['#6366F1', '#8B5CF6']}
    style={loadingStyles.container}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 1 }}
  >
    <ActivityIndicator size="large" color="#FFFFFF" />
  </LinearGradient>
);

const loadingStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

const AppNavigator = () => {
  const { isDarkMode } = useContext(ExpenseContext);
  const { isAuthenticated, isAuthLoading } = useContext(AuthContext);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  // Show loading screen while Firebase checks auth state
  if (isAuthLoading) {
    return <AuthLoadingScreen />;
  }

  return (
    <NavigationContainer>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: theme.surface,
            borderBottomWidth: 1,
            borderBottomColor: theme.border,
            elevation: 0,
            shadowOpacity: 0,
          },
          headerTitleStyle: {
            fontWeight: '700',
            fontSize: 18,
            color: theme.text,
          },
          headerTintColor: theme.primary,
          headerBackTitleVisible: false,
          cardStyle: { backgroundColor: theme.background },
        }}
      >
        {isAuthenticated ? (
          /* ─── Authenticated Flow ─── */
          <>
            {/* Splash Screen (No Header) */}
            <Stack.Screen
              name="Splash"
              component={SplashScreen}
              options={{ headerShown: false }}
            />

            {/* Tab Navigation Wrapper */}
            <Stack.Screen
              name="MainTabs"
              component={TabNavigator}
              options={{ headerShown: false }}
            />

            {/* Add Expense Screen */}
            <Stack.Screen
              name="AddExpense"
              component={AddExpenseScreen}
              options={{
                title: 'Add Expense',
                headerShown: true,
              }}
            />

            {/* Edit Expense Screen */}
            <Stack.Screen
              name="EditExpense"
              component={EditExpenseScreen}
              options={{
                title: 'Edit Expense',
                headerShown: true,
              }}
            />
          </>
        ) : (
          /* ─── Auth Flow ─── */
          <>
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Signup"
              component={SignupScreen}
              options={{ headerShown: false }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
