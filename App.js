import 'react-native-gesture-handler';
import React, { useContext } from 'react';
import { Provider as PaperProvider } from 'react-native-paper';

import { AuthProvider } from './src/context/AuthContext';
import { ExpenseProvider, ExpenseContext } from './src/context/ExpenseContext';
import AppNavigator from './src/navigation/AppNavigator';
import { paperLightTheme, paperDarkTheme } from './src/utils/theme';

// Wrapper component to access context and set the appropriate Paper theme
const MainApp = () => {
  const { isDarkMode } = useContext(ExpenseContext);
  const paperTheme = isDarkMode ? paperDarkTheme : paperLightTheme;

  return (
    <PaperProvider theme={paperTheme}>
      <AppNavigator />
    </PaperProvider>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <ExpenseProvider>
        <MainApp />
      </ExpenseProvider>
    </AuthProvider>
  );
}
