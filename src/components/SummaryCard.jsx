import React, { useContext, useRef } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { ExpenseContext } from '../context/ExpenseContext';
import { COLORS } from '../utils/theme';

const SummaryCard = ({ 
  title, 
  value, 
  iconName, 
  color, 
  isPrimary = false,
  subtext = null 
}) => {
  const { isDarkMode } = useContext(ExpenseContext);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      friction: 8,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 5,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  const CardWrapper = ({ children }) => {
    if (isPrimary) {
      return (
        <LinearGradient
          colors={[...theme.gradient, theme.gradient[0]]}
          style={[styles.card, styles.gradientCard, theme.cardShadow]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {children}
        </LinearGradient>
      );
    }
    return (
      <View 
        style={[
          styles.card, 
          { 
            backgroundColor: theme.surface, 
            borderColor: isDarkMode ? 'rgba(129, 140, 248, 0.08)' : theme.border,
          }, 
          theme.cardShadow
        ]}
      >
        {children}
      </View>
    );
  };

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <CardWrapper>
          <View style={styles.cardHeader}>
            <Text style={[styles.title, { color: isPrimary ? '#EEF2F6' : theme.textSecondary }]}>
              {title}
            </Text>
            <View 
              style={[
                styles.iconContainer, 
                { backgroundColor: isPrimary ? 'rgba(255,255,255,0.2)' : `${color}15` }
              ]}
            >
              <MaterialCommunityIcons 
                name={iconName} 
                size={20} 
                color={isPrimary ? '#FFFFFF' : color} 
              />
            </View>
          </View>
          
          <Text style={[styles.value, { color: isPrimary ? '#FFFFFF' : theme.text }]}>
            {value}
          </Text>

          {subtext && (
            <Text style={[styles.subtext, { color: isPrimary ? 'rgba(255,255,255,0.8)' : theme.textSecondary }]}>
              {subtext}
            </Text>
          )}
        </CardWrapper>
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'transparent',
    minWidth: 140,
    flex: 1,
    marginHorizontal: 6,
    marginVertical: 6,
  },
  gradientCard: {
    borderWidth: 0,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  iconContainer: {
    padding: 8,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  value: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  subtext: {
    fontSize: 11,
    marginTop: 4,
    fontWeight: '500',
  },
});

export default SummaryCard;
