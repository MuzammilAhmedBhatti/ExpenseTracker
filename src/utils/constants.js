// App categories with color schemes and Material Community Icons names
export const CATEGORIES = [
  { id: 'Food', name: 'Food', icon: 'food-fork-drink', color: '#FF7A00' }, // orange
  { id: 'Transport', name: 'Transport', icon: 'car-side', color: '#17A2B8' }, // cyan
  { id: 'Utilities', name: 'Utilities', icon: 'flash', color: '#FFC107' }, // yellow
  { id: 'Shopping', name: 'Shopping', icon: 'cart-outline', color: '#E83E8C' }, // pink
  { id: 'Entertainment', name: 'Entertainment', icon: 'gamepad-variant-outline', color: '#6F42C1' }, // purple
  { id: 'Health', name: 'Health', icon: 'heart-pulse', color: '#20C997' }, // teal
  { id: 'Education', name: 'Education', icon: 'school-outline', color: '#007BFF' }, // blue
  { id: 'Other', name: 'Other', icon: 'dots-horizontal', color: '#6C757D' }, // grey
];

// Quick Date Filters
export const QUICK_FILTERS = {
  ALL: 'all',
  TODAY: 'today',
  THIS_WEEK: 'week',
  THIS_MONTH: 'month',
  CUSTOM: 'custom',
};

// Storage keys
export const STORAGE_KEYS = {
  EXPENSES: '@ExpenseTrackerPro:expenses',
  THEME: '@ExpenseTrackerPro:isDarkMode',
  USER: '@ExpenseTrackerPro:user',
};
