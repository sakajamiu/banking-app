import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { ActivityIndicator, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../store';
import { loginSuccess } from '../store/auth-slice';
import LoginScreen from '../screens/login-screen';
import DashboardScreen from '../screens/dashboard-screen';
import CustomDrawerContent from './drawer-content';
import { Colors, STORAGE_KEYS } from '../constants';
import { secureStorage } from '../utils';
import { authAPI } from '../services/api';

const Stack = createStackNavigator();
const Drawer = createDrawerNavigator();

const DashboardStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Dashboard" component={DashboardScreen} />
  </Stack.Navigator>
);

const renderDrawerContent = (props: any) => <CustomDrawerContent {...props} />;

const DrawerNavigator = () => (
  <Drawer.Navigator
    drawerContent={renderDrawerContent}
    screenOptions={{
      headerShown: true,
      headerStyle: {
        backgroundColor: Colors.primary,
      },
      headerTintColor: Colors.background,
      headerTitleStyle: {
        fontWeight: 'bold',
      },
      drawerType: 'slide',
      drawerStyle: {
        width: 280,
      },
    }}
  >
    <Drawer.Screen 
      name="DashboardStack" 
      component={DashboardStack}
      options={{
        title: 'SecureBank',
        drawerLabel: 'Dashboard',
      }}
    />
  </Drawer.Navigator>
);

const AppNavigator: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const [isInitializing, setIsInitializing] = React.useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = await secureStorage.getItem(STORAGE_KEYS.USER_TOKEN);
      if (token) {
        const user = await authAPI.verifyToken(token);
        dispatch(loginSuccess({ user, token }));
      }
    } catch (error) {
      console.log('Auto-login failed:', error);
      // Clear invalid token
      await secureStorage.removeItem(STORAGE_KEYS.USER_TOKEN);
    } finally {
      setIsInitializing(false);
    }
  };

  if (isInitializing) {
    return (
      <View style={{ 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center',
        backgroundColor: Colors.background,
      }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <Stack.Screen name="Main" component={DrawerNavigator} />
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
