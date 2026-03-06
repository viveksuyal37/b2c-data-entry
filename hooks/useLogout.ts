import { useRouter } from 'next/navigation';
import { useLogoutMutation } from '@/rtk/services/authService';

export const useLogout = () => {
  const router = useRouter();
  const [logoutMutation, { isLoading }] = useLogoutMutation();

  const logout = async () => {
    try {
      await logoutMutation().unwrap();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Always redirect to login, even if logout API call fails
      router.push('/login');
    }
  };

  return { logout, isLoading };
};
