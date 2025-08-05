import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAppDispatch } from '@/src/store';
import { logout } from '@/src/store/auth-slice';
import { Colors, Typography, Spacing } from '@/src/constants';

interface LogoutButtonProps {
  variant?: 'menu' | 'drawer';
  onPress?: () => void;
}

export const LogoutButton: React.FC<LogoutButtonProps> = ({ 
  variant = 'menu', 
  onPress 
}) => {
  const dispatch = useAppDispatch();

  const handleLogout = () => {
    dispatch(logout());
    router.replace('/(auth)/login');
    
    // Call custom onPress if provided (e.g., to close drawer)
    if (onPress) {
      onPress();
    }
  };

  return (
    <TouchableOpacity 
      style={[
        variant === 'menu' ? styles.menuItem : styles.drawerItem,
        styles.logoutItem
      ]} 
      onPress={handleLogout}
    >
      <Ionicons 
        name="log-out-outline" 
        size={24} 
        color={Colors.error}
        style={variant === 'menu' ? undefined : styles.drawerIcon}
      />
      <Text 
        style={[
          variant === 'menu' ? styles.menuText : styles.drawerText,
          styles.logoutText
        ]}
      >
        Logout
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    marginBottom: Spacing.sm,
  },
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    marginVertical: Spacing.xs,
    borderRadius: 12,
  },
  logoutItem: {
    marginTop: Spacing.lg,
  },
  menuText: {
    flex: 1,
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.medium,
    color: Colors.text,
    marginLeft: Spacing.md,
  },
  drawerText: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.medium,
    color: Colors.textSecondary,
    marginLeft: Spacing.md,
  },
  drawerIcon: {
    marginRight: Spacing.md,
  },
  logoutText: {
    color: Colors.error,
  },
});
