import React, { useContext } from 'react';
import { View, StyleSheet, TextInput, TouchableOpacity, Text } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { ExpenseContext } from '../context/ExpenseContext';
import { COLORS } from '../utils/theme';

const SearchBar = ({ onFilterPress, activeFiltersCount = 0 }) => {
  const { searchQuery, setSearchQuery, isDarkMode } = useContext(ExpenseContext);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  return (
    <View style={styles.container}>
      {/* Input Field Container */}
      <View 
        style={[
          styles.searchSection, 
          { 
            backgroundColor: theme.surface, 
            borderColor: theme.border 
          }
        ]}
      >
        <MaterialCommunityIcons 
          name="magnify" 
          size={20} 
          color={theme.textSecondary} 
          style={styles.searchIcon} 
        />
        
        <TextInput
          style={[styles.input, { color: theme.text }]}
          placeholder="Search by title or category..."
          placeholderTextColor={theme.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
          autoCorrect={false}
        />

        {searchQuery.length > 0 ? (
          <TouchableOpacity 
            onPress={() => setSearchQuery('')}
            style={styles.clearButton}
          >
            <MaterialCommunityIcons 
              name="close-circle" 
              size={18} 
              color={theme.textSecondary} 
            />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Filter Button */}
      <TouchableOpacity 
        style={[
          styles.filterButton, 
          { 
            backgroundColor: activeFiltersCount > 0 ? `${theme.primary}15` : theme.surface,
            borderColor: activeFiltersCount > 0 ? theme.primary : theme.border
          }
        ]}
        onPress={onFilterPress}
        activeOpacity={0.7}
      >
        <MaterialCommunityIcons 
          name="tune" 
          size={20} 
          color={activeFiltersCount > 0 ? theme.primary : theme.textSecondary} 
        />
        
        {activeFiltersCount > 0 ? (
          <View style={[styles.badge, { backgroundColor: theme.primary }]}>
            <Text style={styles.badgeText}>{activeFiltersCount}</Text>
          </View>
        ) : null}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 10,
  },
  searchSection: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    height: 48,
    paddingHorizontal: 10,
  },
  searchIcon: {
    padding: 5,
  },
  input: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 5,
    fontSize: 14,
    fontWeight: '500',
  },
  clearButton: {
    padding: 5,
  },
  filterButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.5,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
});

export default SearchBar;
