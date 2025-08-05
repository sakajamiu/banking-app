import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  AppState,
  AppStateStatus,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as LocalAuthentication from 'expo-local-authentication';
import { Button, ControlledInput } from '@/src/components/ui';
import { useAppDispatch, useAppSelector } from '@/src/store';
import { loginStart, loginSuccess, loginFailure, setBiometricEnabled } from '@/src/store/auth-slice';
import { Colors, Typography, Spacing, STORAGE_KEYS } from '@/src/constants';
import { authAPI } from '@/src/services/api';
import { biometricAuth, secureStorage, errorHandlers } from '@/src/utils';
import { loginValidationSchema } from '@/src/utils/validation';
import { LoginCredentials } from '@/src/types';

// Helper function to get biometric icon
const getBiometricIcon = (type?: LocalAuthentication.AuthenticationType): keyof typeof Ionicons.glyphMap => {
  if (!type) return 'finger-print';
  
  switch (type) {
    case LocalAuthentication.AuthenticationType.FINGERPRINT:
      return 'finger-print';
    case LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION:
      return 'scan';
    case LocalAuthentication.AuthenticationType.IRIS:
      return 'eye';
    default:
      return 'finger-print';
  }
};

export default function LoginScreen() {
  const dispatch = useAppDispatch();
  const { loading, user } = useAppSelector((state) => state.auth);
  
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isValid },
  } = useForm<LoginCredentials>({
    resolver: yupResolver(loginValidationSchema),
    mode: 'onChange',
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const [biometricInfo, setBiometricInfo] = useState<{
    available: boolean;
    biometryType?: LocalAuthentication.AuthenticationType;
    errorMessage?: string;
  }>({ available: false });
  const [storedUsername, setStoredUsername] = useState<string | null>(null);
  const [storedUserName, setStoredUserName] = useState<string | null>(null);
  const [autoPromptTriggered, setAutoPromptTriggered] = useState(false);
  const [appStateVisible, setAppStateVisible] = useState(AppState.currentState);

  useEffect(() => {
    initializeLogin();
  }, []);

  useEffect(() => {
    if (user) {
      router.replace('/(app)/dashboard');
    }
  }, [user]);

  // Listen for app state changes to trigger biometric on app foreground
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (appStateVisible.match(/inactive|background/) && nextAppState === 'active') {
        // App has come to the foreground, reset auto-prompt for biometric
        if (storedUsername && storedUserName && biometricInfo.available) {
          setTimeout(() => {
            handleBiometricLogin(true);
          }, 500);
        }
      }
      setAppStateVisible(nextAppState);
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription?.remove();
  }, [appStateVisible, storedUsername, storedUserName, biometricInfo.available]);

  const initializeLogin = async () => {
    await checkBiometricCapability();
    await loadStoredUserInfo();
  };

  const checkBiometricCapability = async () => {
    try {
      const capability = await biometricAuth.canUseBiometric();
      setBiometricInfo(capability);
      
      if (capability.available) {
        const storedBiometric = await secureStorage.getItem(STORAGE_KEYS.BIOMETRIC_ENABLED);
        dispatch(setBiometricEnabled(storedBiometric === 'true'));
      }
    } catch (error) {
      console.error('Error checking biometric capability:', error);
    }
  };

  const loadStoredUserInfo = async () => {
    try {
      const username = await secureStorage.getItem(STORAGE_KEYS.USERNAME);
      const userName = await secureStorage.getItem('USER_NAME');
      
      if (username) {
        setStoredUsername(username);
        setValue('username', username);
      }
      
      if (userName) {
        setStoredUserName(userName);
      }

      // Auto-prompt biometric authentication for returning users if biometric is available
      if (username && userName && !autoPromptTriggered) {
        setAutoPromptTriggered(true);
        // Check if biometric is available before auto-prompting
        const capability = await biometricAuth.canUseBiometric();
        if (capability.available) {
          setTimeout(() => {
            handleBiometricLogin(true); // Auto prompt
          }, 800); // Reduced delay for better UX
        }
      }
    } catch (error) {
      console.error('Error loading stored user info:', error);
    }
  };

  const authenticateWithBiometric = async (isAutoPrompt: boolean) => {
    const result = await biometricAuth.authenticate({
      promptMessage: isAutoPrompt 
        ? `Welcome back, ${storedUserName}! Use ${biometricAuth.getBiometryTypeName(biometricInfo.biometryType!)} to sign in quickly`
        : `Use ${biometricAuth.getBiometryTypeName(biometricInfo.biometryType!)} to sign in`,
      fallbackLabel: 'Use Password Instead',
      disableDeviceFallback: false,
    });
    return result;
  };

  const getUserDataForBiometric = async () => {
    const users = await authAPI.getAllUsers();
    const userData = users.find(user => user.username === storedUsername);
    
    if (!userData) {
      throw new Error('User not found');
    }
    
    return {
      user: userData,
      token: `biometric_token_${userData.id}_${Date.now()}`
    };
  };

  const processSuccessfulBiometricAuth = async (isAutoPrompt: boolean) => {
    try {
      const mockResponse = await getUserDataForBiometric();
      dispatch(loginSuccess(mockResponse));
    } catch (apiError: any) {
      console.error('Failed to get user data for biometric auth:', apiError);
      dispatch(loginFailure('User data not found. Please login with password.'));
      if (!isAutoPrompt) {
        Alert.alert('Authentication Failed', 'Please login with your password.');
      }
    }
  };

  const processFailedBiometricAuth = (result: { error?: string }, isAutoPrompt: boolean) => {
    dispatch(loginFailure(result.error || 'Biometric authentication failed'));
    if (!isAutoPrompt && result.error) {
      Alert.alert('Authentication Failed', result.error);
    }
  };

  const handleBiometricLogin = async (isAutoPrompt: boolean = false) => {
    try {
      if (!storedUsername) {
        if (!isAutoPrompt) {
          Alert.alert('Error', 'No saved user found for biometric authentication');
        }
        return;
      }

      dispatch(loginStart());
      
      const result = await authenticateWithBiometric(isAutoPrompt);

      if (result.success) {
        await processSuccessfulBiometricAuth(isAutoPrompt);
      } else {
        processFailedBiometricAuth(result, isAutoPrompt);
      }
    } catch (error: any) {
      const errorMessage = errorHandlers.getErrorMessage(error);
      dispatch(loginFailure(errorMessage));
      if (!isAutoPrompt) {
        Alert.alert('Error', 'Biometric authentication failed. Please try again.');
      }
    }
  };

  const onSubmit = async (data: LoginCredentials) => {
    try {
      dispatch(loginStart());
      
      const response = await authAPI.login(data);
      
      await secureStorage.setItem(STORAGE_KEYS.USERNAME, data.username);
      await secureStorage.setItem('USER_NAME', response.user.name);
      
      dispatch(loginSuccess(response));
    } catch (error: any) {
      const errorMessage = errorHandlers.getErrorMessage(error);
      dispatch(loginFailure(errorMessage));
      Alert.alert('Login Failed', errorMessage);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient
        colors={[Colors.primary, Colors.primaryDark]}
        style={styles.gradient}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Ionicons 
                name="card-outline" 
                size={64} 
                color="#FFFFFF" 
              />
            </View>
            <Text style={styles.title}>Interswitch</Text>
            {storedUserName ? (
              <Text style={styles.subtitle}>Welcome back, {storedUserName}!</Text>
            ) : (
              <Text style={styles.subtitle}>Secure Banking Made Simple</Text>
            )}
          </View>

          <View style={styles.formContainer}>
            {!storedUsername && (
              <ControlledInput
                name="username"
                control={control}
                label="Username"
                placeholder="Enter your username"
                autoCapitalize="none"
                autoCorrect={false}
                leftIcon="person-outline"
                error={errors.username}
                required
              />
            )}

            <ControlledInput
              name="password"
              control={control}
              label="Password"
              placeholder="Enter your password"
              secureTextEntry
              leftIcon="lock-closed-outline"
              error={errors.password}
              required
            />

            <View style={styles.buttonContainer}>
              <Button
                title="Sign In"
                onPress={handleSubmit(onSubmit)}
                disabled={!isValid || loading}
                loading={loading}
                style={{
                  ...styles.loginButton,
                  ...(biometricInfo.available ? styles.loginButtonWithBiometric : styles.loginButtonFull)
                }}
              />

              {biometricInfo.available && (
                <TouchableOpacity
                  style={styles.biometricButton}
                  onPress={() => handleBiometricLogin(false)}
                  disabled={loading || !storedUsername}
                >
                  <View style={styles.biometricButtonContent}>
                    <Ionicons
                      name={getBiometricIcon(biometricInfo.biometryType)}
                      size={24}
                      color={!storedUsername ? '#FFFFFF60' : "#FFFFFF"}
                      style={styles.biometricIcon}
                    />
                  </View>
                  {!storedUsername && (
                    <Text style={styles.biometricDisabledText}>
                      Login first to enable
                    </Text>
                  )}
                </TouchableOpacity>
              )}
            </View>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Don't have an account?{' '}
              <Text 
                style={styles.linkText}
                onPress={() => router.push('/(auth)/signup')}
              >
                Sign Up
              </Text>
            </Text>
            
            
          </View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginTop: Spacing.xl * 2,
    marginBottom: Spacing.xl,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#FFFFFF20',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: Typography.sizes.xxl,
    fontWeight: Typography.weights.bold,
    color: '#FFFFFF',
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.regular,
    color: '#FFFFFFCC',
    textAlign: 'center',
  },
  formContainer: {
    flex: 1,
    justifyContent: 'center',
    marginVertical: Spacing.lg,
  },
  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'stretch',
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  loginButton: {
    marginTop: 0,
    marginBottom: 0,
  },
  loginButtonFull: {
    flex: 1,
  },
  loginButtonWithBiometric: {
    flex: 1,
  },
  biometricButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    width: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    position: 'relative',
  },
  biometricButtonContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  biometricIcon: {
    marginRight: 0,
  },
  biometricDisabledText: {
    position: 'absolute',
    bottom: -18,
    fontSize: 8,
    color: '#FFFFFF60',
    textAlign: 'center',
    width: 80,
    left: -10,
  },
  footer: {
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  footerText: {
    fontSize: Typography.sizes.sm,
    color: '#FFFFFFCC',
    textAlign: 'center',
  },
  linkText: {
    color: '#FFFFFF',
    fontWeight: Typography.weights.semiBold,
  },
});
