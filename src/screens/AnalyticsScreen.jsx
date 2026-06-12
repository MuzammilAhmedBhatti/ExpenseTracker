import React, { useContext } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  SafeAreaView, 
  RefreshControl,
  Platform 
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { ExpenseContext } from '../context/ExpenseContext';
import { COLORS } from '../utils/theme';
import { formatCurrency, getCategoryStats } from '../utils/helpers';

// Components
import CategoryChart from '../components/CategoryChart';

const AnalyticsScreen = () => {
  const { 
    filteredExpenses, 
    isLoading, 
    isDarkMode, 
    refreshExpenses,
    categoriesList 
  } = useContext(ExpenseContext);

  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  // 1. Calculations
  const totalSpending = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
  const stats = getCategoryStats(filteredExpenses, categoriesList);
  
  // Highest spending category
  const highestCategoryObj = stats.length > 0 ? stats[0] : null;
  const highestCategory = highestCategoryObj ? highestCategoryObj.category : 'N/A';
  const highestAmount = highestCategoryObj ? highestCategoryObj.amount : 0;
  const highestColor = highestCategoryObj ? highestCategoryObj.color : theme.textSecondary;

  // Average expense amount
  const averageSpend = filteredExpenses.length > 0 
    ? totalSpending / filteredExpenses.length 
    : 0;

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
        {/* Analytics Summary Cards */}
        <View style={styles.summaryContainer}>
          <View style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.border }, theme.cardShadow]}>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Total Period Spend</Text>
            <Text style={[styles.statValue, { color: theme.text }]}>{formatCurrency(totalSpending)}</Text>
            <View style={[styles.statBadge, { backgroundColor: `${theme.primary}15` }]}>
              <MaterialCommunityIcons name="trending-down" size={14} color={theme.primary} />
              <Text style={[styles.statBadgeText, { color: theme.primary }]}>
                {filteredExpenses.length} transactions
              </Text>
            </View>
          </View>

          <View style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.border }, theme.cardShadow]}>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Average / Item</Text>
            <Text style={[styles.statValue, { color: theme.text }]}>{formatCurrency(averageSpend)}</Text>
            <View style={[styles.statBadge, { backgroundColor: `${theme.secondary}15` }]}>
              <MaterialCommunityIcons name="calculator-variant-outline" size={14} color={theme.secondary} />
              <Text style={[styles.statBadgeText, { color: theme.secondary }]}>Mean value</Text>
            </View>
          </View>
        </View>

        {/* Highest Spend Segment */}
        {highestCategoryObj && (
          <View 
            style={[
              styles.highestSpendBanner, 
              { 
                backgroundColor: `${highestColor}10`, 
                borderColor: `${highestColor}30` 
              }
            ]}
          >
            <MaterialCommunityIcons name="fire" size={24} color={highestColor} />
            <View style={styles.highestSpendTextContainer}>
              <Text style={[styles.highestSpendLabel, { color: theme.textSecondary }]}>
                Highest Expense Category
              </Text>
              <Text style={[styles.highestSpendVal, { color: theme.text }]}>
                {highestCategory} ({formatCurrency(highestAmount)})
              </Text>
            </View>
          </View>
        )}

        {/* Visual Charts Container */}
        <CategoryChart />

        {/* Category breakdown rows */}
        <View style={styles.breakdownHeaderRow}>
          <Text style={[styles.breakdownTitle, { color: theme.text }]}>Category Breakdown</Text>
        </View>

        {stats.length > 0 ? (
          <View style={[styles.breakdownCard, { backgroundColor: theme.surface, borderColor: theme.border }, theme.cardShadow]}>
            {stats.map((item, index) => {
              const categoryDetails = categoriesList.find(c => c.name === item.category) || {};
              return (
                <View key={item.category}>
                  <View style={styles.breakdownRow}>
                    {/* Left Icon & Category Name */}
                    <View style={styles.catLeft}>
                      <View style={[styles.iconBox, { backgroundColor: `${item.color}15` }]}>
                        <MaterialCommunityIcons name={categoryDetails.icon || 'tag'} size={18} color={item.color} />
                      </View>
                      <View style={styles.nameDetails}>
                        <Text style={[styles.catNameText, { color: theme.text }]}>{item.category}</Text>
                        <Text style={[styles.catCountText, { color: theme.textSecondary }]}>
                          {item.count} {item.count === 1 ? 'transaction' : 'transactions'}
                        </Text>
                      </View>
                    </View>

                    {/* Right Amount & Percent */}
                    <View style={styles.catRight}>
                      <Text style={[styles.catAmountText, { color: theme.text }]}>
                        {formatCurrency(item.amount)}
                      </Text>
                      <Text style={[styles.catPercentText, { color: theme.textSecondary }]}>
                        {item.percentage}% of total
                      </Text>
                    </View>
                  </View>

                  {/* Visual Premium Progress Bar */}
                  <View style={styles.progressContainer}>
                    <View style={[styles.progressBarBg, { backgroundColor: theme.border }]}>
                      <View 
                        style={[
                          styles.progressBarFill, 
                          { 
                            backgroundColor: item.color, 
                            width: `${item.percentage}%` 
                          }
                        ]} 
                      />
                    </View>
                  </View>

                  {/* Render thin line separator if not last item */}
                  {index < stats.length - 1 && (
                    <View style={[styles.rowSeparator, { backgroundColor: theme.border }]} />
                  )}
                </View>
              );
            })}
          </View>
        ) : (
          <View style={[styles.emptyBreakdown, { borderColor: theme.border }]}>
            <Text style={{ color: theme.textSecondary, textAlign: 'center' }}>
              No categories to analyze yet. Add transactions to see breakdown details.
            </Text>
          </View>
        )}

        <View style={{ height: Platform.OS === 'ios' ? 100 : 80 }} />
      </ScrollView>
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
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginHorizontal: 4,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 8,
    letterSpacing: -0.2,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  statBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    marginLeft: 4,
  },
  highestSpendBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  highestSpendTextContainer: {
    marginLeft: 10,
  },
  highestSpendLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 2,
  },
  highestSpendVal: {
    fontSize: 13,
    fontWeight: '700',
  },
  breakdownHeaderRow: {
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 10,
  },
  breakdownTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  breakdownCard: {
    borderRadius: 20,
    borderWidth: 1,
    marginHorizontal: 16,
    padding: 16,
    marginBottom: 10,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  catLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  nameDetails: {
    justifyContent: 'center',
  },
  catNameText: {
    fontSize: 14,
    fontWeight: '700',
  },
  catCountText: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2,
  },
  catRight: {
    alignItems: 'flex-end',
  },
  catAmountText: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  catPercentText: {
    fontSize: 10.5,
    fontWeight: '500',
    marginTop: 2,
  },
  progressContainer: {
    paddingLeft: 48,
    marginTop: 6,
    marginBottom: 10,
  },
  progressBarBg: {
    height: 6,
    borderRadius: 3,
    width: '100%',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  rowSeparator: {
    height: 1,
    marginVertical: 10,
  },
  emptyBreakdown: {
    borderRadius: 20,
    borderWidth: 1,
    borderStyle: 'dashed',
    marginHorizontal: 16,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default AnalyticsScreen;
