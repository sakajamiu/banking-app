import { useEffect } from 'react';
import { router } from 'expo-router';
import { useAppSelector } from '@/src/store';

export default function Index() {
  const { user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    // Redirect based on authentication status
    if (user) {
      router.replace('/(app)/dashboard');
    } else {
      router.replace('/(auth)/login');
    }
  }, [user]);

  return null; // This component just handles routing
}
