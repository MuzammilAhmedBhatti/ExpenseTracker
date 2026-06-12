import React, { useEffect, useRef, useContext } from 'react';
import { StyleSheet, Text, View, Animated, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { ExpenseContext } from '../context/ExpenseContext';
import { COLORS } from '../utils/theme';

const { height, width } = Dimensions.get('window');

const SplashScreen = ({ navigation }) => {
  const { isDarkMode } = useContext(ExpenseContext);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  
  // Animation hooks
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const glowAnim = useRef(new Animated.Value(0.5)).current;
  const taglineSlide = useRef(new Animated.Value(20)).current;

  // Floating particles
  const particle1 = useRef(new Animated.Value(0)).current;
  const particle2 = useRef(new Animated.Value(0)).current;
  const particle3 = useRef(new Animated.Value(0)).current;
  const particle4 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Main entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(taglineSlide, {
        toValue: 0,
        duration: 1200,
        useNativeDriver: true,
      }),
    ]).start();

    // Pulsing glow on the logo
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0.5,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Floating particles
    const floatLoop = (anim, dur) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, { toValue: 1, duration: dur, useNativeDriver: true }),
          Animated.timing(anim, { toValue: 0, duration: dur, useNativeDriver: true }),
        ])
      );

    floatLoop(particle1, 3200).start();
    floatLoop(particle2, 4000).start();
    floatLoop(particle3, 2800).start();
    floatLoop(particle4, 3600).start();

    // Auto-navigate after 2.5 seconds
    const timer = setTimeout(() => {
      navigation.replace('MainTabs');
    }, 2500);

    return () => clearTimeout(timer);
  }, [fadeAnim, scaleAnim]);

  // Use a nice background: dark theme gets a deep midnight gradient, light gets a clean indigo gradient
  const gradientColors = isDarkMode 
    ? ['#0B0F19', '#1a1040', '#0B0F19'] 
    : ['#6366F1', '#8B5CF6', '#4F46E5'];

  // Particle interpolations
  const p1Y = particle1.interpolate({ inputRange: [0, 1], outputRange: [0, -30] });
  const p1X = particle1.interpolate({ inputRange: [0, 1], outputRange: [0, 12] });
  const p2Y = particle2.interpolate({ inputRange: [0, 1], outputRange: [0, 20] });
  const p2X = particle2.interpolate({ inputRange: [0, 1], outputRange: [0, -15] });
  const p3Y = particle3.interpolate({ inputRange: [0, 1], outputRange: [0, -18] });
  const p4Y = particle4.interpolate({ inputRange: [0, 1], outputRange: [0, 25] });
  const p4X = particle4.interpolate({ inputRange: [0, 1], outputRange: [0, 10] });

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={gradientColors}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Floating Particles */}
        <Animated.View style={[styles.particle, styles.p1, { transform: [{ translateY: p1Y }, { translateX: p1X }] }]} />
        <Animated.View style={[styles.particle, styles.p2, { transform: [{ translateY: p2Y }, { translateX: p2X }] }]} />
        <Animated.View style={[styles.particle, styles.p3, { transform: [{ translateY: p3Y }] }]} />
        <Animated.View style={[styles.particle, styles.p4, { transform: [{ translateY: p4Y }, { translateX: p4X }] }]} />

        <Animated.View 
          style={[
            styles.logoWrapper, 
            { 
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }]
            }
          ]}
        >
          {/* Outer Glow Ring */}
          <Animated.View style={[styles.glowRing, { opacity: glowAnim }]} />

          {/* Main Icon Circle */}
          <View style={styles.iconCircle}>
            <MaterialCommunityIcons 
              name="wallet-giftcard" 
              size={56} 
              color={isDarkMode ? theme.primary : '#FFFFFF'} 
            />
          </View>

          {/* App Title */}
          <Text style={styles.appName}>Expense Tracker Pro</Text>
          
          {/* App Tagline with slide-in */}
          <Animated.Text 
            style={[
              styles.tagline,
              { transform: [{ translateY: taglineSlide }] }
            ]}
          >
            Smart spending, simplified living
          </Animated.Text>
        </Animated.View>

        {/* Footer version text */}
        <Animated.View style={[styles.footer, { opacity: fadeAnim }]}>
          <Text style={styles.versionText}>v1.0.0</Text>
        </Animated.View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  logoWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Floating particles
  particle: {
    position: 'absolute',
    borderRadius: 999,
  },
  p1: {
    width: 140,
    height: 140,
    backgroundColor: 'rgba(139, 92, 246, 0.12)',
    top: height * 0.1,
    left: -20,
  },
  p2: {
    width: 100,
    height: 100,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    top: height * 0.2,
    right: -10,
  },
  p3: {
    width: 70,
    height: 70,
    backgroundColor: 'rgba(236, 72, 153, 0.08)',
    bottom: height * 0.25,
    left: width * 0.15,
  },
  p4: {
    width: 50,
    height: 50,
    backgroundColor: 'rgba(34, 211, 238, 0.08)',
    bottom: height * 0.15,
    right: width * 0.1,
  },

  // Glow ring behind the logo icon
  glowRing: {
    position: 'absolute',
    top: -16,
    width: 152,
    height: 152,
    borderRadius: 76,
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
  },

  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  appName: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginBottom: 10,
  },
  tagline: {
    fontSize: 15,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.7)',
    letterSpacing: 0.3,
  },
  footer: {
    position: 'absolute',
    bottom: 44,
  },
  versionText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.4)',
    letterSpacing: 1,
  },
});

export default SplashScreen;
