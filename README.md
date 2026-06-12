# Expense Tracker Pro 📱💸

**Expense Tracker Pro** is a modern, high-fidelity Personal Expense Tracker mobile application built with **React Native Expo** and **JavaScript (JSX)**. It features state-of-the-art Material Design styling, dynamic Light/Dark mode themes, custom statistical charts, and offline local database persistence.

This project is specifically designed to be clean, modular, and beginner-friendly so that students or junior engineers can confidently modify and explain it during technical job interviews.

---

## 🚀 Key Features

*   **Premium Visual Experience**: Modern cards, shadows, and smooth layout changes tailored to look like premium banking applications.
*   **Animated Splash Screen**: Custom logo, brand name, and fade-in/spring animations with auto-transition.
*   **Dynamic Dark Mode**: A unified theme manager persisted to AsyncStorage that adapts layout colors instantly across the application.
*   **Advanced Analytics & Charts**: Interactive Pie Charts for category distributions and Bar Charts for comparisons, powered by `react-native-chart-kit`.
*   **State Management (Context API)**: Single source of truth managing additions, edits, deletions, searches, and filters.
*   **Persistent Storage (AsyncStorage)**: Expenses and user preferences persist locally so data remains intact between sessions.
*   **Search & Filtering**: Search instantly by name/category. Filter by category tags or date ranges (Today, This Week, This Month, Custom Date Ranges).
*   **Empty State and Pull-to-Refresh**: Modern visual placeholders for empty results and pull-to-refresh logic simulating API updates.

---

## 📂 Folder Structure

The application separates concerns cleanly into logical directories:

```
src/
├── assets/                  # App images and graphic assets
├── components/              # Reusable presentational components
│   ├── ExpenseCard.jsx      # Row layout for individual transaction logs
│   ├── SummaryCard.jsx      # Metric cards with LinearGradient support
│   ├── CategoryChart.jsx    # Chart switcher (Pie vs Bar) wrapper
│   ├── SearchBar.jsx        # Search field with tune icon / filter count badge
│   └── FilterModal.jsx      # Bottom-sheet filter modal
├── context/
│   └── ExpenseContext.jsx   # State machine using Context API
├── navigation/
│   ├── AppNavigator.jsx     # Root Stack navigation (Splash -> MainTabs -> Add/Edit)
│   └── TabNavigator.jsx     # Bottom tab navigation (Dashboard -> Expenses -> Analytics)
├── storage/
│   └── AsyncStorageService.js # Local persistence methods
└── utils/
    ├── constants.js         # Categories list, icons, and keys
    ├── helpers.js           # Currency/Date formatters and aggregation logic
    └── theme.js             # Indigo/Emerald light and dark mode styles
```

---

## 🛠️ Tech Stack & Dependencies

*   **Core**: React Native v0.81 (Expo SDK 54)
*   **Styling**: React Native StyleSheet & Linear Gradient (`expo-linear-gradient`)
*   **UI Library**: React Native Paper (cards, modal provider, icons)
*   **Navigation**: React Navigation (Stack and Bottom Tabs)
*   **Persistence**: AsyncStorage (`@react-native-async-storage/async-storage`)
*   **Charts**: React Native Chart Kit + SVG

---

## ⚙️ Installation & Running Locally

Ensure you have Node.js and the Expo Go app installed on your iOS/Android testing device.

1.  **Install dependencies**:
    ```bash
    npm install
    ```
2.  **Start the Expo Packager**:
    ```bash
    npm start
    ```
3.  **Run on a device or emulator**:
    *   Scan the QR code printed in the terminal using the Expo Go app.
    *   Press `a` to run in an Android Emulator.
    *   Press `i` to run in an iOS Simulator.

---

## 🎓 Interview Cheat Sheet: Questions & Answers

If you are asked to explain this project during a software engineering interview, prepare with these standard questions:

### 1. How is the state managed in this application?
> **Answer**: State is managed globally using **React's Context API** (inside [ExpenseContext.jsx](file:///Applications/Android%20Apps/ExpoApp/src/context/ExpenseContext.jsx)). This provides a single source of truth for expenses, filters, and theme preferences. By wrapping the root component in `ExpenseProvider`, any screen can subscribe to these variables and dispatch actions (`addExpense`, `deleteExpense`, `editExpense`) using the `useContext` Hook, avoiding prop-drilling.

### 2. How did you handle local data persistence?
> **Answer**: I built an asynchronous storage wrapper service ([AsyncStorageService.js](file:///Applications/Android%20Apps/ExpoApp/src/storage/AsyncStorageService.js)) around Expo's standard `@react-native-async-storage/async-storage`. It serialized and stored JavaScript objects as JSON strings. Whenever the global context updates the expenses list, it calls the service's `saveExpenses` method to write changes to local disk instantly.

### 3. How did you implement the Dark Mode theme?
> **Answer**: The dark mode is controlled by an `isDarkMode` boolean in the context provider, which automatically reads the system preference on startup, but allows manual override. I mapped light and dark color variables in [theme.js](file:///Applications/Android%20Apps/ExpoApp/src/utils/theme.js). Every component uses `useContext(ExpenseContext)` to read the active theme status and conditionally apply styling tokens, making the transition seamless across screens.

### 4. What is the search and filtering logic?
> **Answer**: Instead of creating duplicate states or writing repetitive query handlers on each screen, I implemented **derived state** using the `useMemo` Hook in the `ExpenseContext`. Whenever `expenses`, `searchQuery`, or `activeFilters` change, the provider automatically computes the new `filteredExpenses` list. This ensures high performance, clean separation of concerns, and instant updates across the Dashboard, Expense List, and Analytics screens.
