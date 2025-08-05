import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Image,
} from 'react-native';
import { DrawerContentScrollView, DrawerContentComponentProps } from '@react-navigation/drawer';
import { Ionicons } from '@expo/vector-icons';
import { useAppSelector } from '../store';
import { LogoutButton } from '../components/ui';
import { Colors, Typography, Spacing, BorderRadius } from '../constants';

interface DrawerItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  isActive?: boolean;
}

const DrawerItem: React.FC<DrawerItemProps> = ({ icon, label, onPress, isActive = false }) => (
  <TouchableOpacity
    style={[styles.drawerItem, isActive && styles.activeDrawerItem]}
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={`Navigate to ${label}`}
  >
    <Ionicons
      name={icon}
      size={24}
      color={isActive ? Colors.primary : Colors.textSecondary}
      style={styles.drawerIcon}
    />
    <Text style={[styles.drawerItemText, isActive && styles.activeDrawerItemText]}>
      {label}
    </Text>
  </TouchableOpacity>
);

const CustomDrawerContent: React.FC<DrawerContentComponentProps> = (props) => {
  const { user } = useAppSelector((state) => state.auth);
  const { state, navigation } = props;

  const getActiveRoute = () => {
    const route = state.routes[state.index];
    return route.name;
  };

  const activeRoute = getActiveRoute();

  return (
    <SafeAreaView style={styles.container}>
      <DrawerContentScrollView {...props} contentContainerStyle={styles.scrollContent}>
        {/* User Profile Section */}
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            {user?.profileImage ? (
              <Image 
                source={{ uri: user.profileImage }} 
                style={styles.avatarImage}
                defaultSource={require('../../assets/images/icon.png')}
              />
            ) : (
              <Text style={styles.avatarText}>
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </Text>
            )}
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user?.name || 'User'}</Text>
            <Text style={styles.userEmail}>{user?.email || 'user@example.com'}</Text>
          </View>
        </View>

        {/* Navigation Items */}
        <View style={styles.navigationSection}>
          <DrawerItem
            icon="home"
            label="Dashboard"
            onPress={() => navigation.navigate('dashboard')}
            isActive={activeRoute === 'dashboard'}
          />
          <DrawerItem
            icon="card"
            label="My Accounts"
            onPress={() => navigation.navigate('accounts')}
            isActive={activeRoute === 'accounts'}
          />
          <DrawerItem
            icon="swap-horizontal"
            label="Transfer Money"
            onPress={() => navigation.navigate('transfer')}
            isActive={activeRoute === 'transfer'}
          />
          <DrawerItem
            icon="person"
            label="Profile"
            onPress={() => navigation.navigate('profile')}
            isActive={activeRoute === 'profile'}
          />
        </View>

        {/* Logout Section */}
        <View style={styles.logoutSection}>
          <LogoutButton 
            variant="drawer" 
            onPress={() => navigation.closeDrawer()} 
          />
        </View>
      </DrawerContentScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingVertical: Spacing.lg,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    marginBottom: Spacing.lg,
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
    overflow: 'hidden',
  },
  avatarImage: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.full,
  },
  avatarText: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
    color: Colors.background,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semiBold,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  userEmail: {
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
  },
  navigationSection: {
    flex: 1,
    paddingHorizontal: Spacing.md,
  },
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    marginVertical: Spacing.xs,
    borderRadius: BorderRadius.md,
  },
  activeDrawerItem: {
    backgroundColor: Colors.surface,
  },
  drawerIcon: {
    marginRight: Spacing.md,
  },
  drawerItemText: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.medium,
    color: Colors.textSecondary,
  },
  activeDrawerItemText: {
    color: Colors.primary,
    fontWeight: Typography.weights.semiBold,
  },
  logoutSection: {
    paddingHorizontal: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    paddingTop: Spacing.lg,
  },
});

export default CustomDrawerContent;
