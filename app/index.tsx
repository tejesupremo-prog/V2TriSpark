// app/index.tsx
// Entry point — redirects authenticated users to the tabs, otherwise to auth.
import { Redirect } from 'expo-router';
import { useAuthStore } from '@stores/authStore';

export default function Index() {
  const { isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) return null;

  return <Redirect href={isAuthenticated ? '/tabs' : '/auth'} />;
}
