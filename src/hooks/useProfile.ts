import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/data/auth';
import {
  fetchProfile,
  profileQueryKey,
  removeAvatar,
  updateProfile,
  uploadAvatar,
  type ProfilePatch,
  type UserProfile,
} from '@/services/profileService';

export function useProfileQuery() {
  const { user } = useAuth();
  const userId = user?.id;

  return useQuery({
    queryKey: profileQueryKey(userId ?? 'anonymous'),
    queryFn: () =>
      fetchProfile(userId ?? '', {
        fullName: user?.fullName ?? '',
        email: user?.email ?? '',
        studentId: user?.studentId ?? '',
      }),
    enabled: userId !== undefined,
  });
}

/** Saves the edited fields and puts the answer straight into the cache. */
export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id;

  return useMutation({
    mutationFn: (patch: ProfilePatch): Promise<UserProfile> => {
      if (userId === undefined) {
        throw new Error('Sign in again to save your profile.');
      }

      return updateProfile(userId, patch);
    },
    onSuccess: (profile) => {
      queryClient.setQueryData(profileQueryKey(profile.id), profile);
    },
  });
}

export function useUploadAvatar() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id;

  return useMutation({
    mutationFn: (uri: string): Promise<UserProfile> => {
      if (userId === undefined) {
        throw new Error('Sign in again to change your photo.');
      }

      return uploadAvatar(userId, uri);
    },
    onSuccess: (profile) => {
      queryClient.setQueryData(profileQueryKey(profile.id), profile);
    },
  });
}

export function useRemoveAvatar() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id;

  return useMutation({
    mutationFn: (currentUrl: string | null): Promise<UserProfile> => {
      if (userId === undefined) {
        throw new Error('Sign in again to change your photo.');
      }

      return removeAvatar(userId, currentUrl);
    },
    onSuccess: (profile) => {
      queryClient.setQueryData(profileQueryKey(profile.id), profile);
    },
  });
}
