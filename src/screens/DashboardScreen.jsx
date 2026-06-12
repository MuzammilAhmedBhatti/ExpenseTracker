import React, { useContext, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  RefreshControl, 
  SafeAreaView,
  Platform,
  Animated,
  Alert,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { ExpenseContext } from '../context/ExpenseContext';
import { AuthContext } from '../context/AuthContext';
import { COLORS } from '../utils/theme';
import { formatCurrency, getCategoryStats } from '../utils/helpers';

// Components
import SummaryCard from '../components/SummaryCard';
import ExpenseCard from '../components/ExpenseCard';

const DashboardScreen = ({ navigation }) => {
  const { 
    expenses, 
    isLoading, 
    isDarkMode, 
    toggleTheme, 
    refreshExpenses,
    deleteExpense
  } = useContext(ExpenseContext);

  const { user, signOut } = useContext(AuthContext);

  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  // Welcome animation
  const welcomeFade = useRef(new Animated.Value(0)).current;
  const welcomeSlide = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(welcomeFade, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.spring(welcomeSlide, {
        toValue: 0,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Set up header buttons dynamically
  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerRightRow}>
          <TouchableOpacity 
            onPress={toggleTheme} 
            style={styles.headerBtn}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons 
              name={isDarkMode ? 'weather-sunny' : 'weather-night'} 
              size={22} 
              color={theme.primary} 
            />
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={handleSignOut} 
            style={styles.headerBtn}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons 
              name="logout" 
              size={22} 
              color={theme.accent} 
            />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, isDarkMode, theme]);

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: signOut },
      ]
    );
  };

  // Get user's display name or email
  const userName = user?.displayName || user?.email?.split('@')[0] || 'User';
  const userInitials = userName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  // Calculations for Summary
  const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalCount = expenses.length;
  
  // Most used category (by transaction count)
  const categoryStats = getCategoryStats(expenses, useContext(ExpenseContext).categoriesList);
  const mostUsedCategoryObj = categoryStats.length > 0 
    ? [...categoryStats].sort((a, b) => b.count - a.count)[0]
    : null;
  const mostUsedCategory = mostUsedCategoryObj ? mostUsedCategoryObj.category : 'N/A';
  const mostUsedColor = mostUsedCategoryObj ? mostUsedCategoryObj.color : theme.textSecondary;

  // Monthly summary (current calendar month)
  const currentMonthTotal = expenses.reduce((sum, e) => {
    const expDate = new Date(e.date + 'T12:00:00');
    const today = new Date();
    if (expDate.getMonth() === today.getMonth() && expDate.getFullYear() === today.getFullYear()) {
      return sum + e.amount;
    }
    return sum;
  }, 0);

  // Recent 5 expenses
  const recentExpenses = expenses.slice(0, 5);

  const handleEdit = (expense) => {
    navigation.navigate('EditExpense', { expense });
  };

  const handleDelete = (id) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this expense?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteExpense(id) },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl 
            refreshing={isLoading} 
            onRefresh={refreshExpenses} 
            colors={[theme.primary]}
            tintColor={theme.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Welcome Section with User Avatar */}
        <Animated.View 
          style={[
            styles.welcomeContainer,
            {
              opacity: welcomeFade,
              transform: [{ translateY: welcomeSlide }],
            }
          ]}
        >
          <View style={styles.welcomeRow}>
            <View style={styles.welcomeTextContainer}>
              <Text style={[styles.welcomeSub, { color: theme.textSecondary }]}>
                Welcome back,
              </Text>
              <Text style={[styles.welcomeTitle, { color: theme.text }]} numberOfLines={1}>
                {userName} 👋
              </Text>
            </View>

            {/* User Avatar */}
            <View style={[styles.avatarCircle, { backgroundColor: `${theme.primary}20` }]}>
              <Text style={[styles.avatarText, { color: theme.primary }]}>{userInitials}</Text>
            </View>
          </View>
        </Animated.View>

        {/* Highlight Card: Total Spending */}
        <View style={styles.primaryCardWrapper}>
          <SummaryCard 
            title="Total Spending" 
            value={formatCurrency(totalAmount)} 
            iconName="cash-register" 
            color={theme.primary} 
            isPrimary={true}
            subtext="Overall total expenses tracked"
          />
        </View>

        {/* Summary Grid */}
        <View style={styles.gridContainer}>
          <View style={styles.gridRow}>
            <SummaryCard 
              title="This Month" 
              value={formatCurrency(currentMonthTotal)} 
              iconName="calendar-month" 
              color="#20C997" // Teal
              subtext="Current calendar month"
            />
            <SummaryCard 
              title="Transactions" 
              value={totalCount.toString()} 
              iconName="format-list-bulleted" 
              color="#FFC107" // Amber
              subtext="Total items purchased"
            />
          </View>
          <View style={styles.gridRow}>
            <SummaryCard 
              title="Top Category" 
              value={mostUsedCategory} 
              iconName="tag" 
              color={mostUsedColor} 
              subtext={mostUsedCategoryObj ? `${mostUsedCategoryObj.count} transactions` : 'No data'}
            />
          </View>
        </View>

        {/* Recent Expenses List Header */}
        <View style={styles.listHeaderRow}>
          <Text style={[styles.listTitle, { color: theme.text }]}>Recent Transactions</Text>
          {expenses.length > 5 && (
            <TouchableOpacity onPress={() => navigation.navigate('Expenses')}>
              <Text style={[styles.viewAllText, { color: theme.primary }]}>View All</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Recent Expenses List */}
        {recentExpenses.length > 0 ? (
          recentExpenses.map((item, index) => (
            <ExpenseCard 
              key={item.id} 
              expense={item} 
              onEdit={handleEdit} 
              onDelete={handleDelete}
              index={index}
            />
          ))
        ) : (
          <View style={[styles.emptyContainer, { borderColor: theme.border }]}>
            <MaterialCommunityIcons name="wallet-outline" size={48} color={theme.textSecondary} />
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No expenses recorded yet.
            </Text>
            <TouchableOpacity 
              style={[styles.emptyButton, { backgroundColor: theme.primary }]}
              onPress={() => navigation.navigate('AddExpense')}
            >
              <Text style={styles.emptyButtonText}>Add Your First Expense</Text>
            </TouchableOpacity>
          </View>
        )}
        
        {/* Padding bottom to avoid overlaying standard tab height */}
        <View style={{ height: Platform.OS === 'ios' ? 100 : 80 }} />
      </ScrollView>

      {/* Floating Action Button (FAB) */}
      <TouchableOpacity 
        style={[styles.fab, { backgroundColor: theme.primary }, styles.fabShadow]}
        onPress={() => navigation.navigate('AddExpense')}
        activeOpacity={0.8}
      >
        <MaterialCommunityIcons name="plus" size={28} color="#FFFFFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 16,
  },
  // Header buttons
  headerRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },
  headerBtn: {
    padding: 8,
    marginLeft: 4,
  },
  // Welcome section
  welcomeContainer: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  welcomeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  welcomeTextContainer: {
    flex: 1,
    marginRight: 12,
  },
  welcomeSub: {
    fontSize: 14,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginTop: 2,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  // Cards & Grid
  primaryCardWrapper: {
    marginHorizontal: 10,
    marginBottom: 8,
  },
  gridContainer: {
    marginHorizontal: 10,
    marginBottom: 16,
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  // List header
  listHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 8,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  viewAllText: {
    fontSize: 13,
    fontWeight: '700',
  },
  // Empty state
  emptyContainer: {
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    margin: 16,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 8,
    marginBottom: 16,
    textAlign: 'center',
  },
  emptyButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  // FAB
  fab: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 100 : 80,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
  },
  fabShadow: {
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
});

export default DashboardScreen;
