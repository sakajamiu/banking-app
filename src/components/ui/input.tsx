import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  ViewStyle,
  TextStyle,
  TextInputProps,
  AccessibilityProps,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, BorderRadius, Spacing } from '../../constants';

export interface InputProps extends Omit<TextInputProps, 'style'>, AccessibilityProps {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightIconPress?: () => void;
  secureTextEntry?: boolean;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
  labelStyle?: TextStyle;
  errorStyle?: TextStyle;
  hintStyle?: TextStyle;
  disabled?: boolean;
  required?: boolean;
}

const Input: React.FC<InputProps> = ({
  label,
  error,
  hint,
  leftIcon,
  rightIcon,
  onRightIconPress,
  secureTextEntry,
  containerStyle,
  inputStyle,
  labelStyle,
  errorStyle,
  hintStyle,
  disabled = false,
  required = false,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(!secureTextEntry);

  const handleFocus = (e: any) => {
    setIsFocused(true);
    props.onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    setIsFocused(false);
    props.onBlur?.(e);
  };

  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
  };

  const getContainerStyle = (): ViewStyle => ({
    marginBottom: Spacing.md,
    ...containerStyle,
  });

  const getLabelStyle = (): TextStyle => ({
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
    color: Colors.text,
    marginBottom: Spacing.xs,
    ...labelStyle,
  });

  const getInputContainerStyle = (): ViewStyle => {
    let borderColor = Colors.border;
    if (error) {
      borderColor = Colors.error;
    } else if (isFocused) {
      borderColor = Colors.primary;
    }

    return {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderRadius: BorderRadius.md,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.sm,
      backgroundColor: disabled ? Colors.surface : Colors.background,
      borderColor,
    };
  };

  const getInputStyle = (): TextStyle => ({
    flex: 1,
    fontSize: Typography.sizes.md,
    color: disabled ? Colors.textLight : Colors.text,
    paddingHorizontal: leftIcon ? Spacing.sm : 0,
    ...inputStyle,
  });

  const getErrorStyle = (): TextStyle => ({
    fontSize: Typography.sizes.xs,
    color: Colors.error,
    marginTop: Spacing.xs,
    ...errorStyle,
  });

  const getHintStyle = (): TextStyle => ({
    fontSize: Typography.sizes.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    ...hintStyle,
  });

  const getAccessibilityLabel = () => {
    if (secureTextEntry && isPasswordVisible) {
      return 'Hide password';
    }
    if (secureTextEntry) {
      return 'Show password';
    }
    return 'Action button';
  };

  const getEffectiveRightIcon = () => {
    if (secureTextEntry) {
      return isPasswordVisible ? 'eye-off' : 'eye';
    }
    return rightIcon;
  };

  const effectiveRightIcon = getEffectiveRightIcon();

  const handleRightIconPress = secureTextEntry
    ? togglePasswordVisibility
    : onRightIconPress;

  return (
    <View style={getContainerStyle()}>
      {label && (
        <Text style={getLabelStyle()}>
          {label}
          {required && <Text style={{ color: Colors.error }}> *</Text>}
        </Text>
      )}
      
      <View style={getInputContainerStyle()}>
        {leftIcon && (
          <Ionicons
            name={leftIcon}
            size={20}
            color={isFocused ? Colors.primary : Colors.textSecondary}
          />
        )}
        
        <TextInput
          {...props}
          style={getInputStyle()}
          onFocus={handleFocus}
          onBlur={handleBlur}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          editable={!disabled}
          placeholderTextColor={Colors.textLight}
          accessibilityLabel={label}
          accessibilityHint={hint || error}
          accessibilityState={{ disabled }}
        />
        
        {effectiveRightIcon && (
          <TouchableOpacity
            onPress={handleRightIconPress}
            disabled={!secureTextEntry && !onRightIconPress}
            accessibilityRole="button"
            accessibilityLabel={getAccessibilityLabel()}
          >
            <Ionicons
              name={effectiveRightIcon}
              size={20}
              color={isFocused ? Colors.primary : Colors.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>
      
      {error && <Text style={getErrorStyle()}>{error}</Text>}
      {hint && !error && <Text style={getHintStyle()}>{hint}</Text>}
    </View>
  );
};

export default Input;
