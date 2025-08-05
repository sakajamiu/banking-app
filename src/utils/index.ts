import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';
import { STORAGE_KEYS, Colors } from '../constants';

// Utility function to format currency
export const formatCurrency = (amount: number, currency: string): string => {
  return new Intl.NumberFormat(`${currency === 'NGN' ? 'en-NG' : 'en-US'}`, {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

// Utility function to get account type color
export const getAccountTypeColor = (accountType: string): string => {
  switch (accountType.toLowerCase()) {
    case 'current':
      return Colors.primary;
    case 'savings':
      return '#4CAF50'; // Green
    case 'credit':
      return '#FF5722'; // Red-Orange
    case 'investment':
      return '#9C27B0'; // Purple
    default:
      return Colors.primary;
  }
};

// Utility function to validate email
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Utility function to validate username
export const isValidUsername = (username: string): boolean => {
  const usernameRegex = /^\w{3,20}$/;
  return usernameRegex.test(username);
};

// Utility function to check password strength
export const getPasswordStrength = (password: string): 'weak' | 'medium' | 'strong' => {
  if (password.length < 6) return 'weak';
  
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  
  if (score < 3) return 'weak';
  if (score < 5) return 'medium';
  return 'strong';
};

// Utility function to debounce function calls
export const debounceFunction = <T extends (...args: any[]) => any>(
  func: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

export const secureStorage = {
  async setItem(key: string, value: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch (error) {
      console.error('Error storing secure item:', error);
      throw error;
    }
  },

  async getItem(key: string): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(key);
    } catch (error) {
      console.error('Error retrieving secure item:', error);
      return null;
    }
  },

  async removeItem(key: string): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      console.error('Error removing secure item:', error);
      throw error;
    }
  },

  async clear(): Promise<void> {
    try {
      const keys = Object.values(STORAGE_KEYS);
      await Promise.all(keys.map(key => SecureStore.deleteItemAsync(key)));
    } catch (error) {
      console.error('Error clearing secure storage:', error);
      throw error;
    }
  },
};

export const biometricAuth = {
  async isAvailable(): Promise<boolean> {
    try {
      const isCompatible = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      return isCompatible && isEnrolled;
    } catch (error) {
      console.error('Error checking biometric availability:', error);
      return false;
    }
  },

  async getSupportedAuthenticationTypes(): Promise<LocalAuthentication.AuthenticationType[]> {
    try {
      return await LocalAuthentication.supportedAuthenticationTypesAsync();
    } catch (error) {
      console.error('Error getting supported authentication types:', error);
      return [];
    }
  },

  async authenticate(options?: {
    promptMessage?: string;
    fallbackLabel?: string;
    disableDeviceFallback?: boolean;
  }): Promise<{
    success: boolean;
    error?: string;
    biometryType?: LocalAuthentication.AuthenticationType;
  }> {
    try {
      const isAvailable = await this.isAvailable();
      if (!isAvailable) {
        return {
          success: false,
          error: 'Biometric authentication is not available on this device',
        };
      }

      const supportedTypes = await this.getSupportedAuthenticationTypes();
      const biometryType = supportedTypes[0]; // Get primary biometry type

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: options?.promptMessage || 'Authenticate to access your account',
        fallbackLabel: options?.fallbackLabel || 'Use Passcode',
        disableDeviceFallback: options?.disableDeviceFallback || false,
        cancelLabel: 'Cancel',
      });

      if (result.success) {
        return {
          success: true,
          biometryType,
        };
      } else {
        return {
          success: false,
          error: result.error || 'Authentication failed',
        };
      }
    } catch (error: any) {
      console.error('Biometric authentication error:', error);
      return {
        success: false,
        error: error.message || 'Authentication failed',
      };
    }
  },

  async canUseBiometric(): Promise<{
    available: boolean;
    biometryType?: LocalAuthentication.AuthenticationType;
    errorMessage?: string;
  }> {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      if (!hasHardware) {
        return {
          available: false,
          errorMessage: 'Device does not support biometric authentication',
        };
      }

      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!isEnrolled) {
        return {
          available: false,
          errorMessage: 'No biometric authentication is enrolled on this device',
        };
      }

      const supportedTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();
      if (supportedTypes.length === 0) {
        return {
          available: false,
          errorMessage: 'No supported biometric authentication types',
        };
      }

      return {
        available: true,
        biometryType: supportedTypes[0],
      };
    } catch (error: any) {
      console.error('Error checking biometric capability:', error);
      return {
        available: false,
        errorMessage: error.message || 'Error checking biometric capability',
      };
    }
  },

  getBiometryTypeName(type: LocalAuthentication.AuthenticationType): string {
    switch (type) {
      case LocalAuthentication.AuthenticationType.FINGERPRINT:
        return 'Fingerprint';
      case LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION:
        return 'Face Recognition';
      case LocalAuthentication.AuthenticationType.IRIS:
        return 'Iris Recognition';
      default:
        return 'Biometric Authentication';
    }
  },

  getBiometryIcon(type: LocalAuthentication.AuthenticationType): keyof typeof import('@expo/vector-icons').Ionicons.glyphMap {
    switch (type) {
      case LocalAuthentication.AuthenticationType.FINGERPRINT:
        return 'finger-print-outline';
      case LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION:
        return 'scan-outline';
      case LocalAuthentication.AuthenticationType.IRIS:
        return 'eye-outline';
      default:
        return 'shield-checkmark-outline';
    }
  },
};

// Utility functions for formatting and validation
export const formatters = {
  currency: (amount: number, currency: string = 'USD'): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount);
  },

  dateTime: (date: string | Date): string => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  },

  accountNumber: (number: string): string => {
    // Format account number with proper masking
    const lastFour = number.slice(-4);
    return `****${lastFour}`;
  },

  phoneNumber: (phone: string): string => {
    // Format phone number
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10) {
      return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    }
    return phone;
  },
};

// Security utilities
export const security = {
  generateToken: (): string => {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substring(2);
    return `${timestamp}_${random}`;
  },

  maskSensitiveData: (data: string, visibleChars: number = 4): string => {
    if (data.length <= visibleChars) return data;
    const visible = data.slice(-visibleChars);
    const masked = '*'.repeat(data.length - visibleChars);
    return `${masked}${visible}`;
  },

  validateSecureContext: (): boolean => {
    // In a real app, you'd check for jailbreak/root detection, SSL pinning, etc.
    return true;
  },
};

// Error handling utilities
export const errorHandlers = {
  getErrorMessage: (error: unknown): string => {
    if (error instanceof Error) {
      return error.message;
    }
    if (typeof error === 'string') {
      return error;
    }
    return 'An unexpected error occurred';
  },

  isNetworkError: (error: unknown): boolean => {
    if (error instanceof Error) {
      return error.message.toLowerCase().includes('network') ||
             error.message.toLowerCase().includes('fetch') ||
             error.message.toLowerCase().includes('timeout');
    }
    return false;
  },

  logError: (context: string, error: unknown): void => {
    console.error(`[${context}]`, error);
    // In production, you'd send this to your error tracking service
  },
};
