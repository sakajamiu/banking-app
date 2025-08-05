import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Button, Input } from '../components/ui';
import { useAppDispatch, useAppSelector } from '../store';
import { loginStart, loginSuccess, loginFailure, setBiometricEnabled } from '../store/auth-slice';
import { Colors, Typography, Spacing, BorderRadius, STORAGE_KEYS } from '../constants';
import { authAPI } from '../services/api';
import { biometricAuth, secureStorage } from '../utils';

const LoginScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const { loading, user } = useAppSelector((state) => state.auth);
  
  const [credentials, setCredentials] = useState({
    username: '',
    password: '',
  });
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [storedUsername, setStoredUsername] = useState<string | null>(null);

  useEffect(() => {
    checkBiometricSupport();
    loadStoredUsername();
  }, []);

  const checkBiometricSupport = async () => {
    try {
      const isAvailable = await biometricAuth.isAvailable();
      setBiometricAvailable(isAvailable);
    } catch (error) {
      console.error('Error checking biometric support:', error);
    }
  };

  const loadStoredUsername = async () => {
    try {
      const username = await secureStorage.getItem(STORAGE_KEYS.USERNAME);
      if (username) {
        setStoredUsername(username);
        setCredentials(prev => ({ ...prev, username }));
      }
    } catch (error) {
      console.error('Error loading stored username:', error);
    }
  };

  const handleLogin = async () => {
    if (!credentials.username || !credentials.password) {
      Alert.alert('Error', 'Please enter both username and password');
      return;
    }

    dispatch(loginStart());

    try {
      const result = await authAPI.login(credentials);
      
      // Store username for future logins
      await secureStorage.setItem(STORAGE_KEYS.USERNAME, credentials.username);
      await secureStorage.setItem(STORAGE_KEYS.USER_TOKEN, result.token);
      
      dispatch(loginSuccess(result));
      
      // Ask for biometric setup if available and not already set
      if (biometricAvailable) {
        const biometricEnabled = await secureStorage.getItem(STORAGE_KEYS.BIOMETRIC_ENABLED);
        if (biometricEnabled !== 'true') {
          showBiometricSetup();
        }
      }
    } catch (error: any) {
      dispatch(loginFailure(error.message || 'Login failed'));
      Alert.alert('Login Failed', error.message || 'Please check your credentials and try again.');
    }
  };

  const showBiometricSetup = () => {
    Alert.alert(
      'Enable Biometric Authentication',
      'Would you like to use fingerprint or face recognition for faster login?',
      [
        {
          text: 'Not Now',
          style: 'cancel',
        },
        {
          text: 'Enable',
          onPress: () => {
            (async () => {
              try {
                await secureStorage.setItem(STORAGE_KEYS.BIOMETRIC_ENABLED, 'true');
                dispatch(setBiometricEnabled(true));
              } catch (error: any) {
                console.error('Error enabling biometrics:', error);
              }
            })();
          },
        },
      ]
    );
  };

  const handleBiometricLogin = async () => {
    try {
      // Check if biometric is available
      const capability = await biometricAuth.canUseBiometric();
      if (!capability.available) {
        Alert.alert(
          'Biometric Authentication Unavailable',
          capability.errorMessage || 'Biometric authentication is not available on this device.'
        );
        return;
      }

      dispatch(loginStart());

      const result = await biometricAuth.authenticate({
        promptMessage: 'Login to your banking app',
        fallbackLabel: 'Use Password',
      });

      if (result.success) {
        try {
          // Get all users and find the one with stored username
          const allUsers = await authAPI.getAllUsers();
          const userData = allUsers.find(user => user.username === storedUsername);
          
          if (!userData) {
            throw new Error('User not found');
          }

          const mockResponse = {
            user: userData,
            token: `biometric_token_${userData.id}_${Date.now()}`
          };
          
          dispatch(loginSuccess(mockResponse));
        } catch (apiError: any) {
          console.error('Failed to get user data for biometric auth:', apiError);
          dispatch(loginFailure('User data not found. Please login with password.'));
          Alert.alert('Authentication Failed', 'Please login with your password.');
        }
      } else {
        dispatch(loginFailure(result.error || 'Biometric authentication failed'));
        if (result.error) {
          Alert.alert('Authentication Failed', result.error);
        }
      }
    } catch (error: any) {
      console.error('Biometric login error:', error);
      dispatch(loginFailure('Biometric authentication failed'));
      Alert.alert('Error', 'An error occurred during biometric authentication.');
    }
  };

  const getGreeting = () => {
    if (user?.name) {
      return `Welcome back, ${user.name}!`;
    }
    if (storedUsername) {
      return `Welcome back!`;
    }
    return 'Welcome to SecureBank';
  };

  return (
    <LinearGradient
      colors={Colors.gradient.primary as any}
      style={styles.container}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Ionicons name="card" size={48} color={Colors.background} />
            </View>
            <Text style={styles.appName}>SecureBank</Text>
            <Text style={styles.tagline}>Banking made simple and secure</Text>
          </View>

          {/* Greeting */}
          <View style={styles.greetingContainer}>
            <Text style={styles.greeting}>{getGreeting()}</Text>
          </View>

          {/* Login Form */}
          <View style={styles.formContainer}>
            <Input
              label="Username"
              placeholder="Enter your username"
              value={credentials.username}
              onChangeText={(username) =>
                setCredentials(prev => ({ ...prev, username }))
              }
              leftIcon="person"
              autoCapitalize="none"
              autoCorrect={false}
              containerStyle={styles.inputContainer}
              required
            />

            <Input
              label="Password"
              placeholder="Enter your password"
              value={credentials.password}
              onChangeText={(password) =>
                setCredentials(prev => ({ ...prev, password }))
              }
              leftIcon="lock-closed"
              secureTextEntry
              containerStyle={styles.inputContainer}
              required
            />

            <Button
              title={loading ? 'Signing in...' : 'Sign In'}
              onPress={handleLogin}
              loading={loading}
              disabled={loading}
              fullWidth
              style={styles.loginButton}
            />

            {/* Biometric Login Button */}
            {biometricAvailable && storedUsername && (
              <Button
                title="Use Biometric Authentication"
                onPress={handleBiometricLogin}
                variant="outline"
                fullWidth
                style={styles.biometricButton}
                icon={
                  <Ionicons
                    name="finger-print"
                    size={20}
                    color={Colors.background}
                    style={{ marginRight: Spacing.sm }}
                  />
                }
              />
            )}
          </View>

          {/* Demo Credentials */}
          <View style={styles.demoContainer}>
            <Text style={styles.demoTitle}>Demo Credentials</Text>
            <Text style={styles.demoText}>Username: john.doe or jane.smith</Text>
            <Text style={styles.demoText}>Password: password123</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xxl * 2,
    paddingBottom: Spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xxl,
  },
  logoContainer: {
    width: 80,
    height: 80,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  appName: {
    fontSize: Typography.sizes.xxxl,
    fontWeight: Typography.weights.bold,
    color: Colors.background,
    marginBottom: Spacing.xs,
  },
  tagline: {
    fontSize: Typography.sizes.md,
    color: Colors.background,
    opacity: 0.9,
    textAlign: 'center',
  },
  greetingContainer: {
    marginBottom: Spacing.xl,
  },
  greeting: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.semiBold,
    color: Colors.background,
    textAlign: 'center',
  },
  formContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  inputContainer: {
    marginBottom: Spacing.md,
  },
  loginButton: {
    marginTop: Spacing.md,
    backgroundColor: Colors.background,
  },
  biometricButton: {
    marginTop: Spacing.md,
    backgroundColor: 'transparent',
    borderColor: Colors.background,
  },
  demoContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  demoTitle: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semiBold,
    color: Colors.background,
    marginBottom: Spacing.sm,
  },
  demoText: {
    fontSize: Typography.sizes.sm,
    color: Colors.background,
    opacity: 0.9,
    textAlign: 'center',
  },
});

export default LoginScreen;
