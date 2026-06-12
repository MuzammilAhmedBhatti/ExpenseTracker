import React, { createContext, useState, useEffect, useMemo } from 'react';
import AsyncStorageService from '../storage/AsyncStorageService';
import { CATEGORIES, QUICK_FILTERS } from '../utils/constants';
import { isDateInRange } from '../utils/helpers';
import { useColorScheme } from 'react-native';

export const ExpenseContext = createContext();

// Generate dynamic dates relative to today for mock data
const getPastDateStr = (daysAgo) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().split('T')[0];
};

const MOCK_EXPENSES = [
  {
    id: 'mock-1',
    title: 'Weekly Grocery Run',
    amount: 145.80,
    category: 'Food',
    date: getPastDateStr(1),
    notes: 'Trader Joe\'s weekly restocking',
  },
  {
    id: 'mock-2',
    title: 'Uber to Office',
    amount: 22.50,
    category: 'Transport',
    date: getPastDateStr(0),
    notes: 'Commute in rain',
  },
  {
    id: 'mock-3',
    title: 'Monthly Electric Bill',
    amount: 87.40,
    category: 'Utilities',
    date: getPastDateStr(3),
    notes: 'Power & Grid charges',
  },
  {
    id: 'mock-4',
    title: 'Sneakers Purchase',
    amount: 110.00,
    category: 'Shopping',
    date: getPastDateStr(4),
    notes: 'Nike Air Max discount',
  },
  {
    id: 'mock-5',
    title: 'Movie Night',
    amount: 32.00,
    category: 'Entertainment',
    date: getPastDateStr(6),
    notes: 'Popcorn and ticket for IMAX',
  },
  {
    id: 'mock-6',
    title: 'Pharmacy Refill',
    amount: 15.20,
    category: 'Health',
    date: getPastDateStr(8),
    notes: 'Multivitamins & allergy meds',
  },
  {
    id: 'mock-7',
    title: 'React Native Course',
    amount: 49.99,
    category: 'Education',
    date: getPastDateStr(12),
    notes: 'Advanced expo hooks tutorial',
  },
  {
    id: 'mock-8',
    title: 'Starbucks Coffee',
    amount: 6.75,
    category: 'Food',
    date: getPastDateStr(0),
    notes: 'Caramel Macchiato',
  },
  {
    id: 'mock-9',
    title: 'Gas Refill',
    amount: 45.00,
    category: 'Transport',
    date: getPastDateStr(7),
    notes: 'Chevron Fueling',
  },
];

export const ExpenseProvider = ({ children }) => {
  const systemColorScheme = useColorScheme();
  
  // App states
  const [expenses, setExpenses] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // Filter states
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [dateFilterType, setDateFilterType] = useState(QUICK_FILTERS.ALL);
  const [customStartDate, setCustomStartDate] = useState(null);
  const [customEndDate, setCustomEndDate] = useState(null);

  // Initialize data on mount
  useEffect(() => {
    const initializeApp = async () => {
      try {
        setIsLoading(true);
        
        // 1. Get Expenses
        const storedExpenses = await AsyncStorageService.getExpenses();
        if (storedExpenses && storedExpenses.length > 0) {
          setExpenses(storedExpenses);
        } else {
          // First time launch - save mock data
          await AsyncStorageService.saveExpenses(MOCK_EXPENSES);
          setExpenses(MOCK_EXPENSES);
        }

        // 2. Get Theme
        const storedTheme = await AsyncStorageService.getThemePreference();
        if (storedTheme !== null) {
          setIsDarkMode(storedTheme);
        } else {
          // Default to system preference
          setIsDarkMode(systemColorScheme === 'dark');
        }
      } catch (error) {
        console.error('Initialization error in ExpenseProvider:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeApp();
  }, [systemColorScheme]);

  // Synchronize with AsyncStorage whenever expenses change
  const updateExpensesStateAndStorage = async (newExpenses) => {
    setExpenses(newExpenses);
    await AsyncStorageService.saveExpenses(newExpenses);
  };

  // Add Expense
  const addExpense = async (expense) => {
    const newExpense = {
      ...expense,
      id: Date.now().toString(), // unique numeric string
      amount: parseFloat(expense.amount),
    };
    const updatedExpenses = [newExpense, ...expenses];
    await updateExpensesStateAndStorage(updatedExpenses);
  };

  // Edit Expense
  const editExpense = async (id, updatedFields) => {
    const updatedExpenses = expenses.map((item) => {
      if (item.id === id) {
        return {
          ...item,
          ...updatedFields,
          amount: parseFloat(updatedFields.amount),
        };
      }
      return item;
    });
    await updateExpensesStateAndStorage(updatedExpenses);
  };

  // Delete Expense
  const deleteExpense = async (id) => {
    const updatedExpenses = expenses.filter((item) => item.id !== id);
    await updateExpensesStateAndStorage(updatedExpenses);
  };

  // Toggle Dark Mode
  const toggleTheme = async () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    await AsyncStorageService.saveThemePreference(newMode);
  };

  // Simulate pull-to-refresh with a delay
  const refreshExpenses = async () => {
    setIsLoading(true);
    const storedExpenses = await AsyncStorageService.getExpenses();
    setExpenses(storedExpenses);
    setTimeout(() => {
      setIsLoading(false);
    }, 600); // smooth visual delay
  };

  // Filter Action setters
  const applyFilters = (category, dateRange, start = null, end = null) => {
    setSelectedCategory(category);
    setDateFilterType(dateRange);
    setCustomStartDate(start);
    setCustomEndDate(end);
  };

  const clearFilters = () => {
    setSelectedCategory('All');
    setDateFilterType(QUICK_FILTERS.ALL);
    setCustomStartDate(null);
    setCustomEndDate(null);
    setSearchQuery('');
  };

  // Derived State: Computed list of expenses after filtering, searching, and sorting
  const filteredExpenses = useMemo(() => {
    let list = [...expenses];

    // 1. Text Search matching title or category
    if (searchQuery.trim().length > 0) {
      const query = searchQuery.toLowerCase().trim();
      list = list.filter(
        (item) =>
          item.title.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query)
      );
    }

    // 2. Category Filter
    if (selectedCategory !== 'All') {
      list = list.filter((item) => item.category === selectedCategory);
    }

    // 3. Date Filter
    if (dateFilterType !== QUICK_FILTERS.ALL) {
      list = list.filter((item) =>
        isDateInRange(item.date, dateFilterType, customStartDate, customEndDate)
      );
    }

    // 4. Sort by date descending (most recent first), and secondary by ID
    return list.sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [expenses, searchQuery, selectedCategory, dateFilterType, customStartDate, customEndDate]);

  const value = {
    expenses,
    filteredExpenses,
    searchQuery,
    setSearchQuery,
    isLoading,
    isDarkMode,
    toggleTheme,
    addExpense,
    editExpense,
    deleteExpense,
    refreshExpenses,
    selectedCategory,
    dateFilterType,
    customStartDate,
    customEndDate,
    applyFilters,
    clearFilters,
    categoriesList: CATEGORIES,
  };

  return (
    <ExpenseContext.Provider value={value}>
      {children}
    </ExpenseContext.Provider>
  );
};
