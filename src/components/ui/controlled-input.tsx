import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  TextInputProps,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Control, Controller, FieldError } from 'react-hook-form';
import { Colors, Typography, Spacing, BorderRadius } from '@/src/constants';

interface ControlledInputProps extends Omit<TextInputProps, 'value' | 'onChangeText'> {
  name: string;
  control: Control<any>;
  label?: string;
  placeholder?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightIconPress?: () => void;
  error?: FieldError;
  secureTextEntry?: boolean;
  required?: boolean;
  showPasswordStrength?: boolean;
  passwordStrength?: {
    score: number;
    feedback: string[];
    isStrong: boolean;
  };
}

export const ControlledInput: React.FC<ControlledInputProps> = ({
  name,
  control,
  label,
  placeholder,
  leftIcon,
  rightIcon,
  onRightIconPress,
  error,
  secureTextEntry,
  required = false,
  showPasswordStrength = false,
  passwordStrength,
  ...textInputProps
}) => {
  const [isPasswordVisible, setIsPasswordVisible] = React.useState(!secureTextEntry);

  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
  };

  const getPasswordStrengthColor = (score: number): string => {
    if (score <= 2) return '#FF6B6B';
    if (score <= 4) return '#FFB366';
    return '#51CF66';
  };

  const getPasswordStrengthText = (score: number): string => {
    if (score <= 2) return 'Weak';
    if (score <= 4) return 'Medium';
    return 'Strong';
  };

  return (
    <View style={styles.container}>
      {label && (
        <View style={styles.labelContainer}>
          <Text style={styles.label}>
            {label}
            {required && <Text style={styles.required}> *</Text>}
          </Text>
        </View>
      )}
      
      <Controller
        name={name}
        control={control}
        render={({ field: { onChange, onBlur, value } }) => (
          <View>
            <View style={[
              styles.inputContainer,
              error && styles.inputContainerError,
            ]}>
              {leftIcon && (
                <Ionicons
                  name={leftIcon}
                  size={20}
                  color={error ? Colors.error : Colors.textSecondary}
                  style={styles.leftIcon}
                />
              )}
              
              <TextInput
                style={[
                  styles.input,
                  leftIcon && styles.inputWithLeftIcon,
                  (rightIcon || secureTextEntry) && styles.inputWithRightIcon,
                ]}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder={placeholder}
                placeholderTextColor={Colors.textSecondary}
                secureTextEntry={secureTextEntry && !isPasswordVisible}
                autoCapitalize="none"
                autoCorrect={false}
                {...textInputProps}
              />
              
              {(rightIcon || secureTextEntry) && (
                <TouchableOpacity
                  style={styles.rightIconContainer}
                  onPress={secureTextEntry ? togglePasswordVisibility : onRightIconPress}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={
                      secureTextEntry
                        ? isPasswordVisible
                          ? 'eye-off-outline'
                          : 'eye-outline'
                        : rightIcon || 'help-circle-outline'
                    }
                    size={20}
                    color={error ? Colors.error : Colors.textSecondary}
                  />
                </TouchableOpacity>
              )}
            </View>

            {/* Password Strength Indicator */}
            {showPasswordStrength && passwordStrength && value && (
              <View style={styles.passwordStrengthContainer}>
                <View style={styles.passwordStrengthBar}>
                  <View
                    style={[
                      styles.passwordStrengthFill,
                      {
                        width: `${(passwordStrength.score / 5) * 100}%`,
                        backgroundColor: getPasswordStrengthColor(passwordStrength.score),
                      },
                    ]}
                  />
                </View>
                <Text
                  style={[
                    styles.passwordStrengthText,
                    { color: getPasswordStrengthColor(passwordStrength.score) },
                  ]}
                >
                  {getPasswordStrengthText(passwordStrength.score)}
                </Text>
              </View>
            )}

            {/* Error Message */}
            {error && (
              <View style={styles.errorContainer}>
                <Ionicons
                  name="alert-circle-outline"
                  size={16}
                  color={Colors.error}
                  style={styles.errorIcon}
                />
                <Text style={styles.errorText}>{error.message}</Text>
              </View>
            )}
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  labelContainer: {
    marginBottom: Spacing.xs,
  },
  label: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
    color: Colors.text,
  },
  required: {
    color: Colors.error,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 48,
  },
  inputContainerError: {
    borderColor: Colors.error,
  },
  input: {
    flex: 1,
    fontSize: Typography.sizes.md,
    color: Colors.text,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  inputWithLeftIcon: {
    paddingLeft: Spacing.xs,
  },
  inputWithRightIcon: {
    paddingRight: Spacing.xs,
  },
  leftIcon: {
    marginLeft: Spacing.md,
  },
  rightIconContainer: {
    padding: Spacing.sm,
    marginRight: Spacing.xs,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  errorIcon: {
    marginRight: Spacing.xs,
  },
  errorText: {
    fontSize: Typography.sizes.sm,
    color: Colors.error,
    flex: 1,
  },
  passwordStrengthContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  passwordStrengthBar: {
    flex: 1,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    marginRight: Spacing.sm,
  },
  passwordStrengthFill: {
    height: '100%',
    borderRadius: 2,
  },
  passwordStrengthText: {
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.medium,
  },
});
