import React, { useState, useContext, useEffect } from 'react';
import { 
  View, 
  StyleSheet, 
  Text, 
  Modal, 
  TouchableOpacity, 
  ScrollView, 
  Platform 
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import DateTimePicker from '@react-native-community/datetimepicker';

import { ExpenseContext } from '../context/ExpenseContext';
import { COLORS } from '../utils/theme';
import { QUICK_FILTERS } from '../utils/constants';

const FilterModal = ({ visible, onClose }) => {
  const { 
    isDarkMode, 
    categoriesList,
    applyFilters,
    clearFilters,
    selectedCategory: currentCategory,
    dateFilterType: currentFilterType,
    customStartDate: currentStart,
    customEndDate: currentEnd
  } = useContext(ExpenseContext);

  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  // Local states to manage staging changes before applying
  const [tempCategory, setTempCategory] = useState('All');
  const [tempFilterType, setTempFilterType] = useState(QUICK_FILTERS.ALL);
  const [tempStartDate, setTempStartDate] = useState(null);
  const [tempEndDate, setTempEndDate] = useState(null);

  // Date picker visibility states
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  // Sync temp states with context when modal opens
  useEffect(() => {
    if (visible) {
      setTempCategory(currentCategory);
      setTempFilterType(currentFilterType);
      setTempStartDate(currentStart ? new Date(currentStart) : null);
      setTempEndDate(currentEnd ? new Date(currentEnd) : null);
    }
  }, [visible, currentCategory, currentFilterType, currentStart, currentEnd]);

  const handleApply = () => {
    applyFilters(
      tempCategory, 
      tempFilterType, 
      tempStartDate ? tempStartDate.toISOString().split('T')[0] : null,
      tempEndDate ? tempEndDate.toISOString().split('T')[0] : null
    );
    onClose();
  };

  const handleClear = () => {
    clearFilters();
    setTempCategory('All');
    setTempFilterType(QUICK_FILTERS.ALL);
    setTempStartDate(null);
    setTempEndDate(null);
    onClose();
  };

  const handleStartDateChange = (event, selectedDate) => {
    setShowStartPicker(Platform.OS === 'ios');
    if (selectedDate) {
      setTempStartDate(selectedDate);
      // Ensure end date is not before start date
      if (tempEndDate && selectedDate > tempEndDate) {
        setTempEndDate(selectedDate);
      }
    }
  };

  const handleEndDateChange = (event, selectedDate) => {
    setShowEndPicker(Platform.OS === 'ios');
    if (selectedDate) {
      setTempEndDate(selectedDate);
    }
  };

  const formatDatePickerLabel = (date) => {
    if (!date) return 'Select Date';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <TouchableOpacity 
          style={styles.backdropPress} 
          activeOpacity={1} 
          onPress={onClose} 
        />
        
        <View style={[styles.modalContent, { backgroundColor: theme.surface }]}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: theme.border }]}>
            <Text style={[styles.headerTitle, { color: theme.text }]}>Filters</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <MaterialCommunityIcons name="close" size={24} color={theme.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollBody} showsVerticalScrollIndicator={false}>
            {/* Quick Date Filters Section */}
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Time Period</Text>
            <View style={styles.chipRow}>
              {[
                { label: 'All Time', value: QUICK_FILTERS.ALL },
                { label: 'Today', value: QUICK_FILTERS.TODAY },
                { label: 'This Week', value: QUICK_FILTERS.THIS_WEEK },
                { label: 'This Month', value: QUICK_FILTERS.THIS_MONTH },
                { label: 'Custom', value: QUICK_FILTERS.CUSTOM },
              ].map(item => (
                <TouchableOpacity
                  key={item.value}
                  style={[
                    styles.chip,
                    { 
                      backgroundColor: tempFilterType === item.value ? theme.primary : (isDarkMode ? '#1E293B' : '#F1F5F9'),
                      borderColor: tempFilterType === item.value ? theme.primary : theme.border
                    }
                  ]}
                  onPress={() => {
                    setTempFilterType(item.value);
                    if (item.value === QUICK_FILTERS.CUSTOM && !tempStartDate) {
                      setTempStartDate(new Date());
                      setTempEndDate(new Date());
                    }
                  }}
                  activeOpacity={0.7}
                >
                  <Text 
                    style={[
                      styles.chipLabel, 
                      { color: tempFilterType === item.value ? '#FFFFFF' : theme.textSecondary }
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Custom Date Inputs */}
            {tempFilterType === QUICK_FILTERS.CUSTOM && (
              <View style={[styles.customDateContainer, { borderColor: theme.border }]}>
                <View style={styles.datePickerCol}>
                  <Text style={[styles.datePickerLabel, { color: theme.textSecondary }]}>Start Date</Text>
                  <TouchableOpacity
                    style={[styles.dateButton, { backgroundColor: isDarkMode ? '#1E293B' : '#F8FAFC', borderColor: theme.border }]}
                    onPress={() => setShowStartPicker(true)}
                  >
                    <MaterialCommunityIcons name="calendar" size={16} color={theme.primary} />
                    <Text style={[styles.dateButtonText, { color: theme.text }]}>
                      {formatDatePickerLabel(tempStartDate)}
                    </Text>
                  </TouchableOpacity>
                  {showStartPicker && (
                    <DateTimePicker
                      value={tempStartDate || new Date()}
                      mode="date"
                      display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                      onChange={handleStartDateChange}
                      maximumDate={new Date()}
                    />
                  )}
                </View>

                <View style={styles.datePickerCol}>
                  <Text style={[styles.datePickerLabel, { color: theme.textSecondary }]}>End Date</Text>
                  <TouchableOpacity
                    style={[styles.dateButton, { backgroundColor: isDarkMode ? '#1E293B' : '#F8FAFC', borderColor: theme.border }]}
                    onPress={() => setShowEndPicker(true)}
                  >
                    <MaterialCommunityIcons name="calendar" size={16} color={theme.primary} />
                    <Text style={[styles.dateButtonText, { color: theme.text }]}>
                      {formatDatePickerLabel(tempEndDate)}
                    </Text>
                  </TouchableOpacity>
                  {showEndPicker && (
                    <DateTimePicker
                      value={tempEndDate || new Date()}
                      mode="date"
                      display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                      onChange={handleEndDateChange}
                      minimumDate={tempStartDate || undefined}
                      maximumDate={new Date()}
                    />
                  )}
                </View>
              </View>
            )}

            {/* Category Section */}
            <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 20 }]}>Category</Text>
            
            {/* Category Grid */}
            <View style={styles.categoryGrid}>
              {/* "All" Option */}
              <TouchableOpacity
                style={[
                  styles.categoryPill,
                  {
                    backgroundColor: tempCategory === 'All' ? theme.primary : (isDarkMode ? '#1E293B' : '#F8FAFC'),
                    borderColor: tempCategory === 'All' ? theme.primary : theme.border
                  }
                ]}
                onPress={() => setTempCategory('All')}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons 
                  name="tag-multiple" 
                  size={16} 
                  color={tempCategory === 'All' ? '#FFFFFF' : theme.textSecondary} 
                />
                <Text style={[styles.categoryPillLabel, { color: tempCategory === 'All' ? '#FFFFFF' : theme.text }]}>
                  All Categories
                </Text>
              </TouchableOpacity>

              {categoriesList.map(cat => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryPill,
                    {
                      backgroundColor: tempCategory === cat.name ? `${cat.color}15` : (isDarkMode ? '#1E293B' : '#F8FAFC'),
                      borderColor: tempCategory === cat.name ? cat.color : theme.border,
                      borderWidth: tempCategory === cat.name ? 1.5 : 1,
                    }
                  ]}
                  onPress={() => setTempCategory(cat.name)}
                  activeOpacity={0.7}
                >
                  <MaterialCommunityIcons 
                    name={cat.icon} 
                    size={16} 
                    color={tempCategory === cat.name ? cat.color : theme.textSecondary} 
                  />
                  <Text 
                    style={[
                      styles.categoryPillLabel, 
                      { 
                        color: tempCategory === cat.name ? cat.color : theme.text,
                        fontWeight: tempCategory === cat.name ? '700' : '500'
                      }
                    ]}
                  >
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={{ height: 40 }} />
          </ScrollView>

          {/* Action Row */}
          <View style={[styles.footer, { borderTopColor: theme.border }]}>
            <TouchableOpacity 
              style={[styles.footerButton, styles.clearBtn, { borderColor: theme.border }]}
              onPress={handleClear}
            >
              <Text style={[styles.footerButtonText, { color: theme.textSecondary }]}>Reset All</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.footerButton, styles.applyBtn, { backgroundColor: theme.primary }]}
              onPress={handleApply}
            >
              <Text style={[styles.footerButtonText, styles.applyBtnText]}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)', // slate-900 transparent
    justifyContent: 'flex-end',
  },
  backdropPress: {
    flex: 1,
  },
  modalContent: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '85%',
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  closeButton: {
    padding: 4,
  },
  scrollBody: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 12,
    letterSpacing: 0.1,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 10,
    borderWidth: 1,
  },
  chipLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  customDateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    marginTop: 4,
    marginBottom: 8,
  },
  datePickerCol: {
    flex: 1,
    marginHorizontal: 4,
  },
  datePickerLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 6,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  dateButtonText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 8,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 10,
    borderWidth: 1,
  },
  categoryPillLabel: {
    fontSize: 12.5,
    marginLeft: 8,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
  },
  footerButton: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 6,
  },
  clearBtn: {
    borderWidth: 1,
  },
  applyBtn: {
    elevation: 2,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  footerButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  applyBtnText: {
    color: '#FFFFFF',
  },
});

export default FilterModal;
