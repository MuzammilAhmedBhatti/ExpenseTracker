import React, { useContext, useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  SectionList, 
  TouchableOpacity, 
  ActivityIndicator, 
  SafeAreaView,
  Platform 
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { ExpenseContext } from '../context/ExpenseContext';
import { COLORS } from '../utils/theme';
import { groupExpensesByDate, formatDate } from '../utils/helpers';
import { QUICK_FILTERS } from '../utils/constants';

// Components
import SearchBar from '../components/SearchBar';
import ExpenseCard from '../components/ExpenseCard';
import FilterModal from '../components/FilterModal';

const ExpensesScreen = ({ navigation }) => {
  const { 
    filteredExpenses, 
    isLoading, 
    isDarkMode, 
    refreshExpenses, 
    deleteExpense,
    selectedCategory,
    dateFilterType,
    clearFilters
  } = useContext(ExpenseContext);

  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  
  // Staging filter modal visibility
  const [modalVisible, setModalVisible] = useState(false);

  // Group filtered expenses by date YYYY-MM-DD
  const sections = groupExpensesByDate(filteredExpenses);

  // Count active filters (category filter and date filter)
  let activeFiltersCount = 0;
  if (selectedCategory !== 'All') activeFiltersCount++;
  if (dateFilterType !== QUICK_FILTERS.ALL) activeFiltersCount++;

  const handleEdit = (expense) => {
    navigation.navigate('AddExpense', { expense }); // Or EditExpense screen
  };

  const handleDelete = (id) => {
    import('react-native').then(({ Alert }) => {
      Alert.alert(
        'Confirm Delete',
        'Are you sure you want to delete this expense?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', style: 'destructive', onPress: () => deleteExpense(id) },
        ]
      );
    });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Top Search & Filter Actions */}
      <SearchBar 
        onFilterPress={() => setModalVisible(true)}
        activeFiltersCount={activeFiltersCount}
      />

      {/* active filter tags indicators if any */}
      {activeFiltersCount > 0 && (
        <View style={styles.activeFiltersIndicatorRow}>
          <Text style={[styles.filtersTitle, { color: theme.textSecondary }]}>
            Active Filters:
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.indicatorsScroll}>
            {selectedCategory !== 'All' && (
              <View style={[styles.tag, { backgroundColor: `${theme.primary}10`, borderColor: theme.primary }]}>
                <Text style={[styles.tagText, { color: theme.primary }]}>{selectedCategory}</Text>
              </View>
            )}
            {dateFilterType !== QUICK_FILTERS.ALL && (
              <View style={[styles.tag, { backgroundColor: `${theme.primary}10`, borderColor: theme.primary }]}>
                <Text style={[styles.tagText, { color: theme.primary }]}>
                  {dateFilterType.charAt(0).toUpperCase() + dateFilterType.slice(1)}
                </Text>
              </View>
            )}
            <TouchableOpacity onPress={clearFilters} style={styles.clearFiltersTag}>
              <Text style={[styles.clearFiltersTagText, { color: theme.accent }]}>Clear All</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      )}

      {/* Main List */}
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        stickySectionHeadersEnabled={true}
        refreshing={isLoading}
        onRefresh={refreshExpenses}
        showsVerticalScrollIndicator={false}
        
        renderItem={({ item }) => (
          <ExpenseCard 
            expense={item} 
            onEdit={(exp) => navigation.navigate('EditExpense', { expense: exp })} 
            onDelete={handleDelete}
          />
        )}
        
        renderSectionHeader={({ section: { title } }) => (
          <View style={[styles.sectionHeader, { backgroundColor: theme.background }]}>
            <Text style={[styles.sectionHeaderText, { color: theme.textSecondary }]}>
              {formatDate(title)}
            </Text>
          </View>
        )}
        
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            {isLoading ? (
              <ActivityIndicator size="large" color={theme.primary} />
            ) : (
              <View style={styles.innerEmpty}>
                <MaterialCommunityIcons name="receipt" size={64} color={theme.textSecondary} />
                <Text style={[styles.emptyTitle, { color: theme.text }]}>No Transactions Found</Text>
                <Text style={[styles.emptySubtext, { color: theme.textSecondary }]}>
                  We couldn't find any expenses matching your search or filters. Try adjusting them!
                </Text>
                {activeFiltersCount > 0 && (
                  <TouchableOpacity 
                    style={[styles.resetButton, { backgroundColor: theme.primary }]}
                    onPress={clearFilters}
                  >
                    <Text style={styles.resetButtonText}>Reset Filters</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </View>
        )}
      />

      {/* Filter Options Modal */}
      <FilterModal 
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingBottom: Platform.OS === 'ios' ? 100 : 80,
  },
  sectionHeader: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  sectionHeaderText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  activeFiltersIndicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  filtersTitle: {
    fontSize: 11,
    fontWeight: '700',
    marginRight: 6,
    textTransform: 'uppercase',
  },
  indicatorsScroll: {
    flexDirection: 'row',
  },
  tag: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 6,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '700',
  },
  clearFiltersTag: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    justifyContent: 'center',
  },
  clearFiltersTagText: {
    fontSize: 11,
    fontWeight: '700',
  },
  emptyContainer: {
    paddingTop: 80,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  innerEmpty: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
  },
  resetButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
});

import { ScrollView } from 'react-native-gesture-handler';

export default ExpensesScreen;
