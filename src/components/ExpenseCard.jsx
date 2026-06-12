import React, { useContext, useRef, useEffect } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Animated } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { ExpenseContext } from '../context/ExpenseContext';
import { COLORS } from '../utils/theme';
import { formatCurrency, formatDate } from '../utils/helpers';

const ExpenseCard = ({ expense, onEdit, onDelete, index = 0 }) => {
  const { isDarkMode, categoriesList } = useContext(ExpenseContext);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  // Slide-in animation
  const slideAnim = useRef(new Animated.Value(30)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const delay = Math.min(index * 80, 400); // Stagger delay, max 400ms
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 350,
          useNativeDriver: true,
        }),
      ]).start();
    }, delay);

    return () => clearTimeout(timer);
  }, [index]);

  // Find category styling info
  const categoryInfo = categoriesList.find(c => c.name === expense.category) || {
    icon: 'dots-horizontal',
    color: '#6C757D',
  };

  return (
    <Animated.View
      style={[
        styles.card,
        { 
          backgroundColor: theme.surface, 
          borderColor: isDarkMode ? 'rgba(129, 140, 248, 0.06)' : theme.border,
        }, 
        theme.cardShadow,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <View style={styles.contentRow}>
        {/* Category Icon Container */}
        <View 
          style={[
            styles.iconContainer, 
            { backgroundColor: `${categoryInfo.color}15` }
          ]}
        >
          <MaterialCommunityIcons 
            name={categoryInfo.icon} 
            size={22} 
            color={categoryInfo.color} 
          />
        </View>

        {/* Details Column */}
        <View style={styles.detailsContainer}>
          <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
            {expense.title}
          </Text>
          <View style={styles.metaRow}>
            <Text style={[styles.categoryTag, { color: categoryInfo.color }]}>
              {expense.category}
            </Text>
            <Text style={styles.separator}>•</Text>
            <Text style={[styles.dateText, { color: theme.textSecondary }]}>
              {formatDate(expense.date)}
            </Text>
          </View>
          {expense.notes ? (
            <Text style={[styles.notesText, { color: theme.textSecondary }]} numberOfLines={2}>
              "{expense.notes}"
            </Text>
          ) : null}
        </View>

        {/* Amount Column */}
        <View style={styles.amountContainer}>
          <Text style={[styles.amountText, { color: theme.text }]}>
            {formatCurrency(expense.amount)}
          </Text>
        </View>
      </View>

      {/* Divider */}
      <View style={[styles.divider, { backgroundColor: theme.border }]} />

      {/* Action Buttons Row */}
      <View style={styles.actionsRow}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => onEdit(expense)}
          activeOpacity={0.6}
        >
          <MaterialCommunityIcons name="pencil-outline" size={16} color={theme.primary} />
          <Text style={[styles.actionText, { color: theme.primary }]}>Edit</Text>
        </TouchableOpacity>
        
        <View style={[styles.verticalSeparator, { backgroundColor: theme.border }]} />

        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => onDelete(expense.id)}
          activeOpacity={0.6}
        >
          <MaterialCommunityIcons name="trash-can-outline" size={16} color={theme.accent} />
          <Text style={[styles.actionText, { color: theme.accent }]}>Delete</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    padding: 16,
    marginVertical: 6,
    marginHorizontal: 16,
    borderWidth: 1,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailsContainer: {
    flex: 1,
    marginLeft: 14,
    paddingRight: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
    letterSpacing: -0.1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryTag: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  separator: {
    marginHorizontal: 6,
    color: '#94A3B8',
    fontSize: 10,
  },
  dateText: {
    fontSize: 11,
    fontWeight: '500',
  },
  notesText: {
    fontSize: 11.5,
    fontStyle: 'italic',
    marginTop: 6,
    fontWeight: '400',
  },
  amountContainer: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  amountText: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 12,
    justifyContent: 'center',
    flex: 1,
  },
  actionText: {
    fontSize: 12.5,
    fontWeight: '600',
    marginLeft: 6,
  },
  verticalSeparator: {
    width: 1,
    height: 14,
  },
});

export default ExpenseCard;
