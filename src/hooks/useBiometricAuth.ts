import { useState, useEffect, useCallback } from 'react';
import * as LocalAuthentication from 'expo-local-authentication';
import { Alert } from 'react-native';
import { secureStorage } from '@/src/utils';
import { STORAGE_KEYS } from '@/src/constants';

export interface BiometricCapabilities {
  isAvailable: boolean;
  supportedTypes: LocalAuthentication.AuthenticationType[];
  hasHardware: boolean;
  isEnrolled: boolean;
}

export interface BiometricAuthResult {
  success: boolean;
  error?: string;
  biometricType?: LocalAuthentication.AuthenticationType;
}

export interface UseBiometricAuthReturn {
  capabilities: BiometricCapabilities;
  isEnabled: boolean;
  isLoading: boolean;
  authenticate: () => Promise<BiometricAuthResult>;
  enableBiometric: () => Promise<boolean>;
  disableBiometric: () => Promise<void>;
  checkCapabilities: () => Promise<void>;
}

export const useBiometricAuth = (): UseBiometricAuthReturn => {
  const [capabilities, setCapabilities] = useState<BiometricCapabilities>({
    isAvailable: false,
    supportedTypes: [],
    hasHardware: false,
    isEnrolled: false,
  });
  const [isEnabled, setIsEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const checkCapabilities = useCallback(async () => {
    try {
      setIsLoading(true);
      
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      const supportedTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();
      
      const newCapabilities: BiometricCapabilities = {
        hasHardware,
        isEnrolled,
        supportedTypes,
        isAvailable: hasHardware && isEnrolled,
      };
      
      setCapabilities(newCapabilities);
      
      // Check if biometric is enabled in settings
      if (newCapabilities.isAvailable) {
        const biometricEnabled = await secureStorage.getItem(STORAGE_KEYS.BIOMETRIC_ENABLED);
        setIsEnabled(biometricEnabled === 'true');
      } else {
        setIsEnabled(false);
      }
    } catch (error) {
      console.error('Error checking biometric capabilities:', error);
      setCapabilities({
        isAvailable: false,
        supportedTypes: [],
        hasHardware: false,
        isEnrolled: false,
      });
      setIsEnabled(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const authenticate = useCallback(async (): Promise<BiometricAuthResult> => {
    try {
      if (!capabilities.isAvailable) {
        return {
          success: false,
          error: 'Biometric authentication is not available',
        };
      }

      const authOptions: LocalAuthentication.LocalAuthenticationOptions = {
        promptMessage: 'Authenticate to access your account',
        cancelLabel: 'Cancel',
        disableDeviceFallback: false,
        fallbackLabel: 'Use Password',
      };

      const result = await LocalAuthentication.authenticateAsync(authOptions);

      if (result.success) {
        return {
          success: true,
          biometricType: capabilities.supportedTypes[0], // Primary biometric type
        };
      } else {
        let errorMessage = 'Authentication failed';
        
        if (result.error === 'user_cancel' || result.error === 'app_cancel') {
          errorMessage = 'Authentication was cancelled';
        } else if (result.error === 'not_available') {
          errorMessage = 'Biometric authentication is not available';
        } else if (result.error === 'not_enrolled') {
          errorMessage = 'No biometric credentials are enrolled';
        } else if (result.error === 'lockout') {
          errorMessage = 'Too many failed attempts. Please try again later';
        } else if (result.error === 'authentication_failed') {
          errorMessage = 'Authentication failed. Please try again';
        }

        return {
          success: false,
          error: errorMessage,
        };
      }
    } catch (error) {
      console.error('Biometric authentication error:', error);
      return {
        success: false,
        error: 'An unexpected error occurred during authentication',
      };
    }
  }, [capabilities]);

  const enableBiometric = useCallback(async (): Promise<boolean> => {
    try {
      if (!capabilities.isAvailable) {
        Alert.alert(
          'Biometric Not Available',
          'Biometric authentication is not available on this device or no biometric credentials are enrolled.'
        );
        return false;
      }

      // Test authentication before enabling
      const authResult = await authenticate();
      
      if (authResult.success) {
        await secureStorage.setItem(STORAGE_KEYS.BIOMETRIC_ENABLED, 'true');
        setIsEnabled(true);
        return true;
      } else {
        Alert.alert(
          'Authentication Failed',
          authResult.error || 'Failed to enable biometric authentication'
        );
        return false;
      }
    } catch (error) {
      console.error('Error enabling biometric:', error);
      Alert.alert(
        'Error',
        'Failed to enable biometric authentication'
      );
      return false;
    }
  }, [capabilities, authenticate]);

  const disableBiometric = useCallback(async (): Promise<void> => {
    try {
      await secureStorage.removeItem(STORAGE_KEYS.BIOMETRIC_ENABLED);
      setIsEnabled(false);
    } catch (error) {
      console.error('Error disabling biometric:', error);
      throw error;
    }
  }, []);

  useEffect(() => {
    checkCapabilities();
  }, [checkCapabilities]);

  return {
    capabilities,
    isEnabled,
    isLoading,
    authenticate,
    enableBiometric,
    disableBiometric,
    checkCapabilities,
  };
};

// Helper function to get biometric type name
export const getBiometricTypeName = (type: LocalAuthentication.AuthenticationType): string => {
  switch (type) {
    case LocalAuthentication.AuthenticationType.FINGERPRINT:
      return 'Fingerprint';
    case LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION:
      return 'Face ID';
    case LocalAuthentication.AuthenticationType.IRIS:
      return 'Iris';
    default:
      return 'Biometric';
  }
};

// Helper function to get biometric icon name
export const getBiometricIconName = (type: LocalAuthentication.AuthenticationType): string => {
  switch (type) {
    case LocalAuthentication.AuthenticationType.FINGERPRINT:
      return 'finger-print';
    case LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION:
      return 'face-recognition';
    case LocalAuthentication.AuthenticationType.IRIS:
      return 'eye';
    default:
      return 'shield-checkmark';
  }
};
