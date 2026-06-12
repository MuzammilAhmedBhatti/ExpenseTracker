import React, { useState, useContext, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Animated,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { AuthContext } from '../context/AuthContext';
import { ExpenseContext } from '../context/ExpenseContext';
import { COLORS } from '../utils/theme';

const { width, height } = Dimensions.get('window');

const SignupScreen = ({ navigation }) => {
  const { signUp, isAuthLoading, authError, clearError } = useContext(AuthContext);
  const { isDarkMode } = useContext(ExpenseContext);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  // Form state
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [localErrors, setLocalErrors] = useState({});
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const logoScale = useRef(new Animated.Value(0.7)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const strengthAnim = useRef(new Animated.Value(0)).current;

  // Floating orbs
  const orb1Anim = useRef(new Animated.Value(0)).current;
  const orb2Anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 5,
        tension: 50,
        useNativeDriver: true,
      }),
    ]).start();

    // Floating orbs
    const orbLoop = (anim, dur) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, { toValue: 1, duration: dur, useNativeDriver: true }),
          Animated.timing(anim, { toValue: 0, duration: dur, useNativeDriver: true }),
        ])
      );

    orbLoop(orb1Anim, 3800).start();
    orbLoop(orb2Anim, 4500).start();
  }, []);

  // Password strength calculation
  const getPasswordStrength = (pwd) => {
    if (!pwd) return { level: 0, label: '', color: '#555' };
    let score = 0;
    if (pwd.length >= 6) score++;
    if (pwd.length >= 10) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    if (score <= 1) return { level: 1, label: 'Weak', color: '#EF4444' };
    if (score <= 2) return { level: 2, label: 'Fair', color: '#F59E0B' };
    if (score <= 3) return { level: 3, label: 'Good', color: '#10B981' };
    return { level: 4, label: 'Strong', color: '#22D3EE' };
  };

  const strength = getPasswordStrength(password);

  useEffect(() => {
    Animated.timing(strengthAnim, {
      toValue: password.length > 0 ? strength.level / 4 : 0,
      duration: 400,
      useNativeDriver: false,
    }).start();
  }, [password, strength.level]);

  const triggerShake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 4, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  };

  const validate = () => {
    const errors = {};
    if (!displayName.trim()) errors.displayName = 'Name is required';
    if (!email.trim()) errors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) errors.email = 'Enter a valid email';
    if (!password.trim()) errors.password = 'Password is required';
    else if (password.length < 6) errors.password = 'Password must be at least 6 characters';
    if (!confirmPassword.trim()) errors.confirmPassword = 'Confirm your password';
    else if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match';
    if (!agreedToTerms) errors.terms = 'You must agree to the terms';
    setLocalErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSignUp = async () => {
    clearError();
    if (!validate()) {
      triggerShake();
      return;
    }

    const result = await signUp(email.trim(), password, displayName.trim());
    if (!result.success) {
      triggerShake();
    }
  };

  const gradientColors = isDarkMode
    ? ['#0B0F19', '#1a1040', '#0B0F19']
    : ['#8B5CF6', '#6366F1', '#4F46E5'];

  const orb1TranslateY = orb1Anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -18],
  });
  const orb2TranslateX = orb2Anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 20],
  });

  const strengthBarWidth = strengthAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={gradientColors}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Floating Orbs */}
        <Animated.View
          style={[
            styles.orb,
            styles.orb1,
            { transform: [{ translateY: orb1TranslateY }] },
          ]}
        />
        <Animated.View
          style={[
            styles.orb,
            styles.orb2,
            { transform: [{ translateX: orb2TranslateX }] },
          ]}
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Logo */}
            <Animated.View
              style={[
                styles.logoContainer,
                {
                  opacity: fadeAnim,
                  transform: [{ scale: logoScale }],
                },
              ]}
            >
              <View style={styles.logoCircle}>
                <MaterialCommunityIcons
                  name="account-plus"
                  size={40}
                  color="#FFFFFF"
                />
              </View>
              <Text style={styles.appTitle}>Create Account</Text>
              <Text style={styles.appSubtitle}>Start tracking your expenses today</Text>
            </Animated.View>

            {/* Form Card */}
            <Animated.View
              style={[
                styles.formCard,
                {
                  opacity: fadeAnim,
                  transform: [
                    { translateY: slideAnim },
                    { translateX: shakeAnim },
                  ],
                  backgroundColor: isDarkMode
                    ? 'rgba(21, 29, 48, 0.85)'
                    : 'rgba(255, 255, 255, 0.18)',
                  borderColor: isDarkMode
                    ? 'rgba(129, 140, 248, 0.2)'
                    : 'rgba(255, 255, 255, 0.35)',
                },
              ]}
            >
              {/* Error Banner */}
              {authError && (
                <View style={styles.errorBanner}>
                  <MaterialCommunityIcons name="alert-circle" size={18} color="#F87171" />
                  <Text style={styles.errorBannerText}>{authError}</Text>
                </View>
              )}

              {/* Display Name */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Full Name</Text>
                <View
                  style={[
                    styles.inputContainer,
                    localErrors.displayName && styles.inputError,
                    {
                      backgroundColor: isDarkMode
                        ? 'rgba(11, 15, 25, 0.6)'
                        : 'rgba(255, 255, 255, 0.25)',
                      borderColor: localErrors.displayName
                        ? '#F87171'
                        : isDarkMode
                        ? 'rgba(129, 140, 248, 0.15)'
                        : 'rgba(255, 255, 255, 0.3)',
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name="account-outline"
                    size={20}
                    color="rgba(255,255,255,0.6)"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.textInput}
                    placeholder="John Doe"
                    placeholderTextColor="rgba(255,255,255,0.35)"
                    value={displayName}
                    onChangeText={(val) => {
                      setDisplayName(val);
                      if (localErrors.displayName) setLocalErrors((p) => ({ ...p, displayName: null }));
                    }}
                    autoCapitalize="words"
                  />
                </View>
                {localErrors.displayName && (
                  <Text style={styles.fieldError}>{localErrors.displayName}</Text>
                )}
              </View>

              {/* Email */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email Address</Text>
                <View
                  style={[
                    styles.inputContainer,
                    localErrors.email && styles.inputError,
                    {
                      backgroundColor: isDarkMode
                        ? 'rgba(11, 15, 25, 0.6)'
                        : 'rgba(255, 255, 255, 0.25)',
                      borderColor: localErrors.email
                        ? '#F87171'
                        : isDarkMode
                        ? 'rgba(129, 140, 248, 0.15)'
                        : 'rgba(255, 255, 255, 0.3)',
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name="email-outline"
                    size={20}
                    color="rgba(255,255,255,0.6)"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.textInput}
                    placeholder="you@example.com"
                    placeholderTextColor="rgba(255,255,255,0.35)"
                    value={email}
                    onChangeText={(val) => {
                      setEmail(val);
                      if (localErrors.email) setLocalErrors((p) => ({ ...p, email: null }));
                      if (authError) clearError();
                    }}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
                {localErrors.email && (
                  <Text style={styles.fieldError}>{localErrors.email}</Text>
                )}
              </View>

              {/* Password */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Password</Text>
                <View
                  style={[
                    styles.inputContainer,
                    localErrors.password && styles.inputError,
                    {
                      backgroundColor: isDarkMode
                        ? 'rgba(11, 15, 25, 0.6)'
                        : 'rgba(255, 255, 255, 0.25)',
                      borderColor: localErrors.password
                        ? '#F87171'
                        : isDarkMode
                        ? 'rgba(129, 140, 248, 0.15)'
                        : 'rgba(255, 255, 255, 0.3)',
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name="lock-outline"
                    size={20}
                    color="rgba(255,255,255,0.6)"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.textInput}
                    placeholder="Min. 6 characters"
                    placeholderTextColor="rgba(255,255,255,0.35)"
                    value={password}
                    onChangeText={(val) => {
                      setPassword(val);
                      if (localErrors.password) setLocalErrors((p) => ({ ...p, password: null }));
                    }}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeBtn}
                  >
                    <MaterialCommunityIcons
                      name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={20}
                      color="rgba(255,255,255,0.5)"
                    />
                  </TouchableOpacity>
                </View>
                {localErrors.password && (
                  <Text style={styles.fieldError}>{localErrors.password}</Text>
                )}

                {/* Password Strength Bar */}
                {password.length > 0 && (
                  <View style={styles.strengthContainer}>
                    <View style={styles.strengthBarBg}>
                      <Animated.View
                        style={[
                          styles.strengthBarFill,
                          {
                            width: strengthBarWidth,
                            backgroundColor: strength.color,
                          },
                        ]}
                      />
                    </View>
                    <Text style={[styles.strengthLabel, { color: strength.color }]}>
                      {strength.label}
                    </Text>
                  </View>
                )}
              </View>

              {/* Confirm Password */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Confirm Password</Text>
                <View
                  style={[
                    styles.inputContainer,
                    localErrors.confirmPassword && styles.inputError,
                    {
                      backgroundColor: isDarkMode
                        ? 'rgba(11, 15, 25, 0.6)'
                        : 'rgba(255, 255, 255, 0.25)',
                      borderColor: localErrors.confirmPassword
                        ? '#F87171'
                        : isDarkMode
                        ? 'rgba(129, 140, 248, 0.15)'
                        : 'rgba(255, 255, 255, 0.3)',
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name="lock-check-outline"
                    size={20}
                    color="rgba(255,255,255,0.6)"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.textInput}
                    placeholder="Re-enter password"
                    placeholderTextColor="rgba(255,255,255,0.35)"
                    value={confirmPassword}
                    onChangeText={(val) => {
                      setConfirmPassword(val);
                      if (localErrors.confirmPassword)
                        setLocalErrors((p) => ({ ...p, confirmPassword: null }));
                    }}
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={styles.eyeBtn}
                  >
                    <MaterialCommunityIcons
                      name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={20}
                      color="rgba(255,255,255,0.5)"
                    />
                  </TouchableOpacity>
                </View>
                {localErrors.confirmPassword && (
                  <Text style={styles.fieldError}>{localErrors.confirmPassword}</Text>
                )}
              </View>

              {/* Terms Checkbox */}
              <TouchableOpacity
                style={styles.termsRow}
                onPress={() => {
                  setAgreedToTerms(!agreedToTerms);
                  if (localErrors.terms) setLocalErrors((p) => ({ ...p, terms: null }));
                }}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.checkbox,
                    agreedToTerms && styles.checkboxChecked,
                    localErrors.terms && { borderColor: '#F87171' },
                  ]}
                >
                  {agreedToTerms && (
                    <MaterialCommunityIcons name="check" size={14} color="#FFFFFF" />
                  )}
                </View>
                <Text style={styles.termsText}>
                  I agree to the{' '}
                  <Text style={styles.termsLink}>Terms & Conditions</Text>
                </Text>
              </TouchableOpacity>
              {localErrors.terms && (
                <Text style={[styles.fieldError, { marginTop: -4, marginBottom: 12 }]}>
                  {localErrors.terms}
                </Text>
              )}

              {/* Sign Up Button */}
              <TouchableOpacity
                style={styles.signUpBtnOuter}
                onPress={handleSignUp}
                activeOpacity={0.85}
                disabled={isAuthLoading}
              >
                <LinearGradient
                  colors={['#8B5CF6', '#6366F1']}
                  style={styles.signUpBtn}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  {isAuthLoading ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <>
                      <MaterialCommunityIcons name="account-check" size={20} color="#FFFFFF" />
                      <Text style={styles.signUpBtnText}>Create Account</Text>
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            {/* Footer */}
            <Animated.View style={[styles.footer, { opacity: fadeAnim }]}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => { clearError(); navigation.goBack(); }}>
                <Text style={styles.footerLink}>Sign In</Text>
              </TouchableOpacity>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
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
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 30,
  },

  // Orbs
  orb: {
    position: 'absolute',
    borderRadius: 999,
  },
  orb1: {
    width: 160,
    height: 160,
    backgroundColor: 'rgba(99, 102, 241, 0.12)',
    top: height * 0.06,
    right: -30,
  },
  orb2: {
    width: 100,
    height: 100,
    backgroundColor: 'rgba(236, 72, 153, 0.1)',
    bottom: height * 0.1,
    left: -20,
  },

  // Logo
  logoContainer: {
    alignItems: 'center',
    marginBottom: 28,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  appTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  appSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.6)',
    letterSpacing: 0.2,
  },

  // Form Card
  formCard: {
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },

  // Error Banner
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(248, 113, 113, 0.12)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(248, 113, 113, 0.25)',
  },
  errorBannerText: {
    color: '#F87171',
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 8,
    flex: 1,
  },

  // Inputs
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    height: 50,
    paddingHorizontal: 14,
  },
  inputError: {
    borderColor: '#F87171',
  },
  inputIcon: {
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    height: '100%',
    fontSize: 14.5,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  eyeBtn: {
    padding: 6,
  },
  fieldError: {
    color: '#F87171',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 6,
    marginLeft: 4,
  },

  // Strength bar
  strengthContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  strengthBarBg: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 2,
    overflow: 'hidden',
    marginRight: 10,
  },
  strengthBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  strengthLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
    minWidth: 44,
    textAlign: 'right',
  },

  // Terms
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 4,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  checkboxChecked: {
    backgroundColor: '#6366F1',
    borderColor: '#6366F1',
  },
  termsText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 13,
    fontWeight: '500',
  },
  termsLink: {
    color: '#A78BFA',
    fontWeight: '700',
  },

  // Sign Up Button
  signUpBtnOuter: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  signUpBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 54,
    borderRadius: 16,
  },
  signUpBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 8,
    letterSpacing: 0.3,
  },

  // Footer
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 16,
  },
  footerText: {
    color: 'rgba(255, 255, 255, 0.55)',
    fontSize: 14,
    fontWeight: '500',
  },
  footerLink: {
    color: '#A78BFA',
    fontSize: 14,
    fontWeight: '700',
  },
});

export default SignupScreen;
