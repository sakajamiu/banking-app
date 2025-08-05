import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Drawer } from 'expo-router/drawer';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/src/constants';
import CustomDrawerContent from '@/src/navigation/drawer-content';

const HomeIcon = ({ color }: { color: string }) => (
  <Ionicons name="home-outline" size={24} color={color} />
);

const AccountsIcon = ({ color }: { color: string }) => (
  <Ionicons name="card-outline" size={24} color={color} />
);

const TransferIcon = ({ color }: { color: string }) => (
  <Ionicons name="swap-horizontal-outline" size={24} color={color} />
);

const ProfileIcon = ({ color }: { color: string }) => (
  <Ionicons name="person-outline" size={24} color={color} />
);

const DrawerContentComponent = (props: any) => <CustomDrawerContent {...props} />;

export default function AppLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Drawer
        drawerContent={DrawerContentComponent}
        screenOptions={{
          headerStyle: {
            backgroundColor: Colors.primary,
          },
          headerTintColor: Colors.background,
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          drawerStyle: {
            backgroundColor: Colors.background,
            width: 280,
          },
          drawerActiveTintColor: Colors.primary,
          drawerInactiveTintColor: Colors.textSecondary,
          drawerLabelStyle: {
            marginLeft: -20,
            fontSize: 16,
          },
        }}
      >
        <Drawer.Screen
          name="dashboard"
          options={{
            title: 'Dashboard',
            headerTitle: 'Interswitch',
            drawerIcon: HomeIcon,
          }}
        />
        <Drawer.Screen
          name="accounts"
          options={{
            title: 'My Accounts',
            drawerIcon: AccountsIcon,
          }}
        />
        <Drawer.Screen
          name="transfer"
          options={{
            title: 'Transfer Money',
            drawerIcon: TransferIcon,
          }}
        />
        <Drawer.Screen
          name="profile"
          options={{
            title: 'Profile',
            drawerIcon: ProfileIcon,
          }}
        />
      </Drawer>
    </GestureHandlerRootView>
  );
}
