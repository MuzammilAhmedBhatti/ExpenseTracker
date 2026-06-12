import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../utils/constants';

class AsyncStorageService {
  /**
   * Save expenses array to AsyncStorage
   * @param {Array} expenses 
   * @returns {Promise<boolean>}
   */
  static async saveExpenses(expenses) {
    try {
      const jsonValue = JSON.stringify(expenses);
      await AsyncStorage.setItem(STORAGE_KEYS.EXPENSES, jsonValue);
      return true;
    } catch (error) {
      console.error('Error saving expenses to AsyncStorage:', error);
      return false;
    }
  }

  /**
   * Fetch expenses array from AsyncStorage
   * @returns {Promise<Array>}
   */
  static async getExpenses() {
    try {
      const jsonValue = await AsyncStorage.getItem(STORAGE_KEYS.EXPENSES);
      return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (error) {
      console.error('Error retrieving expenses from AsyncStorage:', error);
      return [];
    }
  }

  /**
   * Save theme mode preference
   * @param {boolean} isDarkMode 
   * @returns {Promise<boolean>}
   */
  static async saveThemePreference(isDarkMode) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.THEME, JSON.stringify(isDarkMode));
      return true;
    } catch (error) {
      console.error('Error saving theme preference:', error);
      return false;
    }
  }

  /**
   * Retrieve theme mode preference
   * @returns {Promise<boolean|null>}
   */
  static async getThemePreference() {
    try {
      const value = await AsyncStorage.getItem(STORAGE_KEYS.THEME);
      return value !== null ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Error retrieving theme preference:', error);
      return null;
    }
  }
  
  /**
   * Clear all stored data (useful for reset option)
   */
  static async clearAll() {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.EXPENSES);
      await AsyncStorage.removeItem(STORAGE_KEYS.THEME);
      return true;
    } catch (error) {
      console.error('Error clearing AsyncStorage:', error);
      return false;
    }
  }
}

export default AsyncStorageService;
