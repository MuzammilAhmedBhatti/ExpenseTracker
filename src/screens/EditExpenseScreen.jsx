import React, { useState, useContext } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  KeyboardAvoidingView, 
  Platform, 
  SafeAreaView 
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import DateTimePicker from '@react-native-community/datetimepicker';

import { ExpenseContext } from '../context/ExpenseContext';
import { COLORS } from '../utils/theme';

const EditExpenseScreen = ({ route, navigation }) => {
  const { editExpense, categoriesList, isDarkMode } = useContext(ExpenseContext);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  // Extract expense from route parameters
  const { expense } = route.params;

  // Form states populated with existing values
  const [title, setTitle] = useState(expense.title);
  const [amount, setAmount] = useState(expense.amount.toString());
  const [category, setCategory] = useState(expense.category);
  const [date, setDate] = useState(new Date(expense.date + 'T12:00:00')); // avoid timezone shift
  const [notes, setNotes] = useState(expense.notes || '');
  
  // Date Picker visibility
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Validation errors
  const [errors, setErrors] = useState({});

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!title.trim()) {
      newErrors.title = 'Title is required';
    }
    
    if (!amount.trim()) {
      newErrors.amount = 'Amount is required';
    } else {
      const parsedAmount = parseFloat(amount);
      if (isNaN(parsedAmount)) {
        newErrors.amount = 'Please enter a valid number';
      } else if (parsedAmount <= 0) {
        newErrors.amount = 'Amount must be greater than $0';
      }
    }

    if (!date) {
      newErrors.date = 'Date is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    await editExpense(expense.id, {
      title: title.trim(),
      amount: parseFloat(amount),
      category,
      date: date.toISOString().split('T')[0], // Save as YYYY-MM-DD
      notes: notes.trim(),
    });

    navigation.goBack();
  };

  const formatDatePickerLabel = (d) => {
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Form Card */}
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            
            {/* Title Input */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Expense Title</Text>
              <View style={[styles.inputContainer, { borderColor: errors.title ? theme.accent : theme.border }]}>
                <MaterialCommunityIcons name="tag-outline" size={20} color={theme.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.textInput, { color: theme.text }]}
                  placeholder="What did you buy?"
                  placeholderTextColor={theme.textSecondary}
                  value={title}
                  onChangeText={(val) => {
                    setTitle(val);
                    if (errors.title) setErrors(prev => ({ ...prev, title: null }));
                  }}
                />
              </View>
              {errors.title && <Text style={[styles.errorText, { color: theme.accent }]}>{errors.title}</Text>}
            </View>

            {/* Amount Input */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Amount</Text>
              <View style={[styles.inputContainer, { borderColor: errors.amount ? theme.accent : theme.border }]}>
                <MaterialCommunityIcons name="currency-usd" size={20} color={theme.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.textInput, { color: theme.text }]}
                  placeholder="0.00"
                  placeholderTextColor={theme.textSecondary}
                  value={amount}
                  onChangeText={(val) => {
                    setAmount(val);
                    if (errors.amount) setErrors(prev => ({ ...prev, amount: null }));
                  }}
                  keyboardType="decimal-pad"
                />
              </View>
              {errors.amount && <Text style={[styles.errorText, { color: theme.accent }]}>{errors.amount}</Text>}
            </View>

            {/* Date Input */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Date</Text>
              <TouchableOpacity
                style={[styles.inputContainer, { borderColor: theme.border }]}
                onPress={() => setShowDatePicker(true)}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons name="calendar-range" size={20} color={theme.textSecondary} style={styles.inputIcon} />
                <Text style={[styles.textInput, { color: theme.text, paddingTop: 12 }]}>
                  {formatDatePickerLabel(date)}
                </Text>
              </TouchableOpacity>
              
              {showDatePicker && (
                <DateTimePicker
                  value={date}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'inline' : 'default'}
                  onChange={handleDateChange}
                  maximumDate={new Date()}
                />
              )}
            </View>

            {/* Category Select Grid */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Select Category</Text>
              <View style={styles.categoryGrid}>
                {categoriesList.map((cat) => {
                  const isSelected = category === cat.name;
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      style={[
                        styles.categoryBtn,
                        {
                          backgroundColor: isSelected ? `${cat.color}15` : (isDarkMode ? '#1E293B' : '#F8FAFC'),
                          borderColor: isSelected ? cat.color : theme.border,
                          borderWidth: isSelected ? 1.5 : 1,
                        }
                      ]}
                      onPress={() => setCategory(cat.name)}
                      activeOpacity={0.7}
                    >
                      <MaterialCommunityIcons 
                        name={cat.icon} 
                        size={18} 
                        color={isSelected ? cat.color : theme.textSecondary} 
                      />
                      <Text 
                        style={[
                          styles.categoryBtnLabel, 
                          { 
                            color: isSelected ? cat.color : theme.text,
                            fontWeight: isSelected ? '700' : '500' 
                          }
                        ]}
                      >
                        {cat.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Notes Input */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Notes (Optional)</Text>
              <View style={[styles.inputContainer, styles.textAreaContainer, { borderColor: theme.border }]}>
                <MaterialCommunityIcons name="note-text-outline" size={20} color={theme.textSecondary} style={[styles.inputIcon, { marginTop: 10 }]} />
                <TextInput
                  style={[styles.textInput, styles.textAreaInput, { color: theme.text }]}
                  placeholder="Add description..."
                  placeholderTextColor={theme.textSecondary}
                  value={notes}
                  onChangeText={setNotes}
                  multiline={true}
                  numberOfLines={4}
                  blurOnSubmit={true}
                />
              </View>
            </View>

          </View>

          {/* Action Row */}
          <View style={styles.btnRow}>
            <TouchableOpacity 
              style={[styles.btn, styles.cancelBtn, { borderColor: theme.border }]}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <Text style={[styles.btnText, { color: theme.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.btn, styles.saveBtn, { backgroundColor: theme.primary }]}
              onPress={handleSave}
              activeOpacity={0.7}
            >
              <Text style={[styles.btnText, styles.saveBtnText]}>Save Changes</Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  card: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 10,
  },
  inputIcon: {
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    height: '100%',
    fontSize: 14.5,
    fontWeight: '500',
  },
  textAreaContainer: {
    height: 100,
    alignItems: 'flex-start',
  },
  textAreaInput: {
    paddingTop: 10,
    textAlignVertical: 'top',
  },
  errorText: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  categoryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginHorizontal: 4,
    marginBottom: 8,
    borderWidth: 1,
  },
  categoryBtnLabel: {
    fontSize: 11.5,
    marginLeft: 6,
  },
  btnRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  btn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 6,
  },
  cancelBtn: {
    borderWidth: 1,
  },
  saveBtn: {
    elevation: 2,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  btnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  saveBtnText: {
    color: '#FFFFFF',
  },
});

export default EditExpenseScreen;
