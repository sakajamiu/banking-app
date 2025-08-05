import React from 'react';
import {
  View,
  TouchableOpacity,
  ViewStyle,
  AccessibilityProps,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, BorderRadius, Spacing, Shadow } from '../../constants';

export interface CardProps extends AccessibilityProps {
  children?: React.ReactNode;
  variant?: 'default' | 'elevated' | 'outlined' | 'gradient';
  gradientColors?: string[];
  onPress?: () => void;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  disabled?: boolean;
  testID?: string;
}

const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  gradientColors,
  onPress,
  style,
  contentStyle,
  disabled = false,
  testID,
  ...accessibilityProps
}) => {
  const getCardStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      borderRadius: BorderRadius.lg,
      overflow: 'hidden',
    };

    const variantStyles: Record<string, ViewStyle> = {
      default: {
        backgroundColor: Colors.background,
      },
      elevated: {
        backgroundColor: Colors.background,
        ...Shadow.md,
      },
      outlined: {
        backgroundColor: Colors.background,
        borderWidth: 1,
        borderColor: Colors.border,
      },
      gradient: {
        // Gradient background will be handled by LinearGradient
      },
    };

    return {
      ...baseStyle,
      ...variantStyles[variant],
      ...(disabled && { opacity: 0.6 }),
      ...style,
    };
  };

  const getContentStyle = (): ViewStyle => ({
    padding: Spacing.lg,
    ...contentStyle,
  });

  const renderContent = () => (
    <View style={getContentStyle()}>
      {children}
    </View>
  );

  if (variant === 'gradient' && gradientColors) {
    return (
      <View style={getCardStyle()}>
        <LinearGradient
          colors={gradientColors as any}
          style={{ flex: 1 }}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {onPress ? (
            <TouchableOpacity
              onPress={onPress}
              disabled={disabled}
              style={{ flex: 1 }}
              testID={testID}
              accessibilityRole="button"
              accessibilityState={{ disabled }}
              {...accessibilityProps}
            >
              {renderContent()}
            </TouchableOpacity>
          ) : (
            renderContent()
          )}
        </LinearGradient>
      </View>
    );
  }

  if (onPress) {
    return (
      <TouchableOpacity
        style={getCardStyle()}
        onPress={onPress}
        disabled={disabled}
        testID={testID}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        {...accessibilityProps}
      >
        {renderContent()}
      </TouchableOpacity>
    );
  }

  return (
    <View
      style={getCardStyle()}
      testID={testID}
      {...accessibilityProps}
    >
      {renderContent()}
    </View>
  );
};

export default Card;
