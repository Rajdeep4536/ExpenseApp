import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { subscribeToUserProfile } from '../../services/profileService';
import { UserProfile } from '../../types/profile';

export const useUserProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    const unsubscribe = subscribeToUserProfile(
      user,
      nextProfile => {
        setProfile(nextProfile);
        setLoading(false);
        setError(null);
      },
      profileError => {
        setLoading(false);
        setError(profileError.message);
      },
    );

    return unsubscribe;
  }, [user]);

  return {
    error,
    loading,
    profile,
    user,
  };
};
