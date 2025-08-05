import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, ControlledInput } from '@/src/components/ui';
import { useAppDispatch, useAppSelector } from '@/src/store';
import { signupStart, signupSuccess, signupFailure } from '@/src/store/auth-slice';
import { Colors, Typography, Spacing, STORAGE_KEYS } from '@/src/constants';
import { authAPI } from '@/src/services/api';
import { secureStorage, errorHandlers } from '@/src/utils';
import { signupValidationSchema, getPasswordStrength } from '@/src/utils/validation';
import { SignupCredentials } from '@/src/types';

export default function SignupScreen() {
  const dispatch = useAppDispatch();
  const { loading } = useAppSelector((state) => state.auth);
  
  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm<SignupCredentials & { confirmPassword: string }>({
    resolver: yupResolver(signupValidationSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      username: '',
      password: '',
      confirmPassword: '',
    },
  });

  const watchedPassword = watch('password');
  const [passwordStrength, setPasswordStrength] = useState(getPasswordStrength(''));

  // Update password strength when password changes
  React.useEffect(() => {
    if (watchedPassword) {
      setPasswordStrength(getPasswordStrength(watchedPassword));
    }
  }, [watchedPassword]);

  const onSubmit = async (data: SignupCredentials & { confirmPassword: string }) => {
    try {
      dispatch(signupStart());
      
      const { confirmPassword, ...signupData } = data;
      const response = await authAPI.signup(signupData);
      
      await secureStorage.setItem(STORAGE_KEYS.USERNAME, data.username);
      await secureStorage.setItem('USER_NAME', data.name);
      
      dispatch(signupSuccess(response));
      
      Alert.alert('Success', 'Account created successfully!', [
        { text: 'OK', onPress: () => router.replace('/(app)/dashboard') }
      ]);
    } catch (error: any) {
      const errorMessage = errorHandlers.getErrorMessage(error);
      dispatch(signupFailure(errorMessage));
      Alert.alert('Signup Failed', errorMessage);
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
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            
            <View style={styles.logoContainer}>
              <Ionicons 
                name="card-outline" 
                size={64} 
                color="#FFFFFF" 
              />
            </View>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Join Interswitch Today</Text>
          </View>

          <View style={styles.formContainer}>
            <ControlledInput
              name="name"
              control={control}
              label="Full Name"
              placeholder="Enter your full name"
              autoCapitalize="words"
              leftIcon="person-outline"
              error={errors.name}
              required
            />

            <ControlledInput
              name="email"
              control={control}
              label="Email"
              placeholder="Enter your email"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              leftIcon="mail-outline"
              error={errors.email}
              required
            />

            <ControlledInput
              name="username"
              control={control}
              label="Username"
              placeholder="Choose a username"
              autoCapitalize="none"
              autoCorrect={false}
              leftIcon="at-outline"
              error={errors.username}
              required
            />

            <ControlledInput
              name="password"
              control={control}
              label="Password"
              placeholder="Create a password"
              secureTextEntry
              leftIcon="lock-closed-outline"
              error={errors.password}
              required
              showPasswordStrength
              passwordStrength={passwordStrength}
            />

            <ControlledInput
              name="confirmPassword"
              control={control}
              label="Confirm Password"
              placeholder="Confirm your password"
              secureTextEntry
              leftIcon="lock-closed-outline"
              error={errors.confirmPassword}
              required
            />

            <Button
              title="Create Account"
              onPress={handleSubmit(onSubmit)}
              disabled={!isValid || loading}
              loading={loading}
              style={styles.signupButton}
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Already have an account?{' '}
              <Text 
                style={styles.linkText}
                onPress={() => router.replace('/(auth)/login')}
              >
                Sign In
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
    marginTop: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  backButton: {
    position: 'absolute',
    top: 0,
    left: 0,
    padding: Spacing.sm,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#FFFFFF20',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    marginTop: Spacing.xl,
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
  signupButton: {
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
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
