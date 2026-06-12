import React, { useContext, useState } from 'react';
import { View, StyleSheet, Text, Dimensions, TouchableOpacity } from 'react-native';
import { PieChart, BarChart } from 'react-native-chart-kit';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { ExpenseContext } from '../context/ExpenseContext';
import { COLORS } from '../utils/theme';
import { getCategoryStats } from '../utils/helpers';

const screenWidth = Dimensions.get('window').width;

const CategoryChart = () => {
  const { filteredExpenses, categoriesList, isDarkMode } = useContext(ExpenseContext);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  
  const [chartType, setChartType] = useState('pie'); // 'pie' or 'bar'

  // 1. Calculate Stats
  const stats = getCategoryStats(filteredExpenses, categoriesList);

  if (stats.length === 0) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <MaterialCommunityIcons name="chart-arc" size={48} color={theme.textSecondary} />
        <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
          No expense data available for charts
        </Text>
      </View>
    );
  }

  // 2. Format data for Pie Chart
  // Pie chart expects data as: [{ name, amount, color, legendFontColor, legendFontSize }]
  const pieData = stats.map(item => ({
    name: item.category,
    amount: item.amount,
    color: item.color,
    legendFontColor: theme.text,
    legendFontSize: 11,
  }));

  // 3. Format data for Bar Chart
  // Bar chart expects: { labels: [], datasets: [{ data: [] }] }
  // To avoid crowding the labels, let's take the top 5 spending categories
  const topCategories = stats.slice(0, 5);
  const barData = {
    labels: topCategories.map(item => item.category),
    datasets: [
      {
        data: topCategories.map(item => item.amount),
      },
    ],
  };

  const barChartConfig = {
    backgroundGradientFrom: theme.surface,
    backgroundGradientTo: theme.surface,
    decimalPlaces: 0,
    color: (opacity = 1) => theme.primary,
    labelColor: (opacity = 1) => theme.text,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: theme.primary,
    },
    // Customize yAxis labels formatting
    formatYLabel: (val) => `$${Math.round(val)}`,
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.surface, borderColor: theme.border }, theme.cardShadow]}>
      {/* Toggle Controls */}
      <View style={styles.headerRow}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>
          Spending Breakdown
        </Text>
        
        <View style={[styles.toggleContainer, { backgroundColor: isDarkMode ? '#1E293B' : '#F1F5F9' }]}>
          <TouchableOpacity 
            style={[
              styles.toggleButton, 
              chartType === 'pie' && [styles.activeToggle, { backgroundColor: theme.primary }]
            ]}
            onPress={() => setChartType('pie')}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons 
              name="chart-pie" 
              size={16} 
              color={chartType === 'pie' ? '#FFFFFF' : theme.textSecondary} 
            />
            <Text style={[styles.toggleLabel, { color: chartType === 'pie' ? '#FFFFFF' : theme.textSecondary }]}>
              Pie
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[
              styles.toggleButton, 
              chartType === 'bar' && [styles.activeToggle, { backgroundColor: theme.primary }]
            ]}
            onPress={() => setChartType('bar')}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons 
              name="chart-bar" 
              size={16} 
              color={chartType === 'bar' ? '#FFFFFF' : theme.textSecondary} 
            />
            <Text style={[styles.toggleLabel, { color: chartType === 'bar' ? '#FFFFFF' : theme.textSecondary }]}>
              Bar
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Render selected chart */}
      <View style={styles.chartWrapper}>
        {chartType === 'pie' ? (
          <PieChart
            data={pieData}
            width={screenWidth - 48} // container width padding
            height={200}
            chartConfig={barChartConfig}
            accessor="amount"
            backgroundColor="transparent"
            paddingLeft="0"
            absolute // displays absolute values
          />
        ) : (
          <BarChart
            data={barData}
            width={screenWidth - 48}
            height={220}
            chartConfig={barChartConfig}
            verticalLabelRotation={15}
            yAxisLabel="$"
            fromZero={true}
            style={styles.barChartStyle}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    marginVertical: 10,
    marginHorizontal: 16,
    borderWidth: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  toggleContainer: {
    flexDirection: 'row',
    borderRadius: 10,
    padding: 3,
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  activeToggle: {
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
  },
  toggleLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 4,
  },
  chartWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  barChartStyle: {
    marginVertical: 8,
    borderRadius: 16,
  },
  emptyContainer: {
    borderRadius: 16,
    padding: 24,
    marginVertical: 10,
    marginHorizontal: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 8,
    textAlign: 'center',
  },
});

export default CategoryChart;
