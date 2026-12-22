import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar } from '@/components/Avatar';
import { FormField } from '@/components/FormField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { StatusView } from '@/components/StatusView';
import { useAuth } from '@/data/auth';
import {
  useProfileQuery,
  useRemoveAvatar,
  useUpdateProfile,
  useUploadAvatar,
} from '@/hooks/useProfile';
import type { RootStackParamList } from '@/navigation/types';
import type { UserProfile } from '@/services/profileService';
import { pickPhotoFromLibrary, takePhotoWithCamera, type PhotoPickResult } from '@/utils/imagePicker';
import { cardShadow, colors, radius, spacing, typography } from '@/utils/theme';
import {
  validateFullName,
  validateOptionalText,
  validateStudentId,
} from '@/utils/validation';

type EditErrors = {
  fullName?: string;
  studentId?: string;
  program?: string;
  yearLevel?: string;
  bio?: string;
};

export function ProfileScreen() {
  const { user, signOut, refreshUser } = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const profileQuery = useProfileQuery();
  const updateMutation = useUpdateProfile();
  const uploadMutation = useUploadAvatar();
  const removeMutation = useRemoveAvatar();

  const profile = profileQuery.data;
  const [isEditing, setIsEditing] = useState(false);
  const [isPicking, setIsPicking] = useState(false);
  const [draft, setDraft] = useState<UserProfile | null>(profile ?? null);
  const [errors, setErrors] = useState<EditErrors>({});

  // Follow the saved profile when it arrives or changes on the server.
  useEffect(() => {
    if (!isEditing) {
      setDraft(profile ?? null);
    }
  }, [profile, isEditing]);

  const startEditing = useCallback(() => {
    setDraft(profile ?? null);
    setErrors({});
    setIsEditing(true);
  }, [profile]);

  const cancelEditing = useCallback(() => {
    setDraft(profile ?? null);
    setErrors({});
    setIsEditing(false);
  }, [profile]);

  const handlePhotoResult = useCallback(
    async (result: PhotoPickResult) => {
      if (result.status === 'cancelled') {
        return;
      }

      if (result.status === 'denied') {
        if (result.canAskAgain) {
          Alert.alert(
            'Permission needed',
            'TutorHub needs your permission to open the photo. Tap the button again and allow access.',
          );
          return;
        }

        Alert.alert(
          'Permission blocked',
          'Photo access is blocked for TutorHub. Open Settings and allow photos to continue.',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Open Settings',
              onPress: () => {
                void Linking.openSettings();
              },
            },
          ],
        );
        return;
      }

      if (result.status === 'error') {
        Alert.alert('Photo not changed', result.message);
        return;
      }

      try {
        await uploadMutation.mutateAsync(result.uri);
      } catch (error) {
        Alert.alert(
          'Could not upload the photo',
          error instanceof Error ? error.message : 'Check your connection and try again.',
        );
      }
    },
    [uploadMutation],
  );

  const handleChangePhoto = useCallback(async () => {
    setIsPicking(true);

    try {
      await handlePhotoResult(await pickPhotoFromLibrary());
    } finally {
      setIsPicking(false);
    }
  }, [handlePhotoResult]);

  const handleTakePhoto = useCallback(async () => {
    setIsPicking(true);

    try {
      await handlePhotoResult(await takePhotoWithCamera());
    } finally {
      setIsPicking(false);
    }
  }, [handlePhotoResult]);

  const handleRemovePhoto = useCallback(() => {
    Alert.alert('Remove profile photo?', 'Your default avatar will show instead.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          removeMutation.mutate(profile?.avatarUrl ?? null, {
            onError: (error) => {
              Alert.alert(
                'Could not remove the photo',
                error instanceof Error ? error.message : 'Try again.',
              );
            },
          });
        },
      },
    ]);
  }, [profile, removeMutation]);

  const handleSave = useCallback(async () => {
    if (draft === null) {
      return;
    }

    const nextErrors: EditErrors = {
      fullName: validateFullName(draft.fullName),
      studentId: validateStudentId(draft.studentId),
      program: validateOptionalText(draft.program, 'Program'),
      yearLevel: validateOptionalText(draft.yearLevel, 'Year level'),
      bio: validateOptionalText(draft.bio, 'Bio'),
    };

    setErrors(nextErrors);

    if (Object.values(nextErrors).some((value) => value !== undefined)) {
      return;
    }

    try {
      const saved = await updateMutation.mutateAsync({
        fullName: draft.fullName,
        studentId: draft.studentId,
        bio: draft.bio,
        program: draft.program,
        yearLevel: draft.yearLevel,
        campus: draft.campus,
      });

      setDraft(saved);
      setIsEditing(false);
      await refreshUser();
      Alert.alert('Profile saved', 'Your changes are saved in TutorHub.');
    } catch (error) {
      Alert.alert(
        'Could not save your profile',
        error instanceof Error ? error.message : 'Check your connection and try again.',
      );
    }
  }, [draft, updateMutation, refreshUser]);

  const handleLogout = useCallback(() => {
    Alert.alert('Log out of TutorHub?', 'You can sign in again with your email.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: () => {
          void signOut().catch((error: unknown) => {
            Alert.alert(
              'Could not log out',
              error instanceof Error ? error.message : 'Check your connection and try again.',
            );
          });
        },
      },
    ]);
  }, [signOut]);

  const displayName =
    profile !== undefined && profile.fullName.length > 0
      ? profile.fullName
      : (user?.fullName ?? 'TutorHub student');
  const email =
    profile !== undefined && profile.email.length > 0 ? profile.email : (user?.email ?? 'Not set');
  const isUploading = uploadMutation.isPending || removeMutation.isPending;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Avatar photoUri={profile?.avatarUrl ?? null} name={displayName} />
          <Text style={styles.name}>{displayName}</Text>
          <Text style={styles.meta}>
            {profile !== undefined && profile.studentId.length > 0
              ? profile.studentId
              : 'No student ID yet'}
          </Text>
          <Text style={styles.campus}>{profile?.campus ?? 'USTP Villanueva Campus'}</Text>

          {isUploading ? (
            <View style={styles.uploading}>
              <ActivityIndicator color={colors.textOnNavy} />
              <Text style={styles.uploadingText}>Saving photo…</Text>
            </View>
          ) : (
            <View style={styles.photoRow}>
              <Pressable
                accessibilityRole="button"
                testID="change-photo"
                disabled={isPicking}
                onPress={() => {
                  void handleChangePhoto();
                }}
                style={({ pressed }) => [styles.photoButton, pressed && styles.pressed]}
              >
                <Ionicons name="images-outline" size={16} color={colors.textOnNavy} />
                <Text style={styles.photoLabel}>Gallery</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                testID="take-photo"
                disabled={isPicking}
                onPress={() => {
                  void handleTakePhoto();
                }}
                style={({ pressed }) => [styles.photoButton, pressed && styles.pressed]}
              >
                <Ionicons name="camera-outline" size={16} color={colors.textOnNavy} />
                <Text style={styles.photoLabel}>Camera</Text>
              </Pressable>

              {profile?.avatarUrl != null ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={handleRemovePhoto}
                  style={({ pressed }) => [styles.photoButtonOutline, pressed && styles.pressed]}
                >
                  <Ionicons name="trash-outline" size={16} color={colors.textOnNavyMuted} />
                  <Text style={styles.photoOutlineLabel}>Remove</Text>
                </Pressable>
              ) : null}
            </View>
          )}
        </View>

        {profileQuery.isLoading ? (
          <View style={styles.loading}>
            <ActivityIndicator color={colors.navy} />
            <Text style={styles.loadingText}>Loading your profile…</Text>
          </View>
        ) : profileQuery.isError ? (
          <StatusView
            tone="error"
            icon="⚠️"
            title="Could not load your profile"
            message={
              profileQuery.error instanceof Error
                ? profileQuery.error.message
                : 'Check your connection and try again.'
            }
            actionLabel="Retry"
            onAction={() => {
              void profileQuery.refetch();
            }}
          />
        ) : isEditing && draft !== null ? (
          <View style={[styles.card, cardShadow]}>
            <Text style={styles.cardTitle}>Edit profile</Text>

            <FormField
              testID="profile-name"
              label="Full name"
              value={draft.fullName}
              onChangeText={(value) => {
                setDraft((current) => (current === null ? current : { ...current, fullName: value }));
                setErrors((current) => ({ ...current, fullName: undefined }));
              }}
              placeholder="Juan Dela Cruz"
              autoCapitalize="words"
              error={errors.fullName}
            />

            <FormField
              testID="profile-student-id"
              label="Student ID"
              value={draft.studentId}
              onChangeText={(value) => {
                setDraft((current) =>
                  current === null
                    ? current
                    : { ...current, studentId: value.replace(/[^0-9]/g, '').slice(0, 10) },
                );
                setErrors((current) => ({ ...current, studentId: undefined }));
              }}
              placeholder="2023123456"
              keyboardType="number-pad"
              maxLength={10}
              hint="Exactly 10 digits."
              error={errors.studentId}
            />

            <FormField
              label="Email (read only)"
              value={email}
              onChangeText={() => undefined}
              editable={false}
              hint="Contact the campus office to change your email."
            />

            <FormField
              label="Bio"
              value={draft.bio}
              onChangeText={(value) => {
                setDraft((current) => (current === null ? current : { ...current, bio: value }));
                setErrors((current) => ({ ...current, bio: undefined }));
              }}
              placeholder="What do you study? What do you want help with?"
              multiline
              maxLength={600}
              error={errors.bio}
            />

            <FormField
              label="Program"
              value={draft.program}
              onChangeText={(value) => {
                setDraft((current) => (current === null ? current : { ...current, program: value }));
                setErrors((current) => ({ ...current, program: undefined }));
              }}
              placeholder="BSIT"
              autoCapitalize="characters"
              error={errors.program}
            />

            <FormField
              label="Year level"
              value={draft.yearLevel}
              onChangeText={(value) => {
                setDraft((current) =>
                  current === null ? current : { ...current, yearLevel: value },
                );
                setErrors((current) => ({ ...current, yearLevel: undefined }));
              }}
              placeholder="3"
              keyboardType="number-pad"
              maxLength={1}
              error={errors.yearLevel}
            />

            <FormField
              label="Campus"
              value={draft.campus}
              onChangeText={(value) =>
                setDraft((current) => (current === null ? current : { ...current, campus: value }))
              }
              placeholder="USTP Villanueva Campus"
              autoCapitalize="words"
            />

            <PrimaryButton
              label="Save Changes"
              onPress={() => {
                void handleSave();
              }}
              loading={updateMutation.isPending}
              icon="checkmark"
            />
            <PrimaryButton
              label="Cancel Editing"
              variant="secondary"
              onPress={cancelEditing}
              style={styles.spaced}
            />
          </View>
        ) : (
          <View style={[styles.card, cardShadow]}>
            <Text style={styles.cardTitle}>Account information</Text>

            <InfoRow label="Full name" value={displayName} />
            <InfoRow
              label="Student ID"
              value={
                profile !== undefined && profile.studentId.length > 0
                  ? profile.studentId
                  : 'Not set'
              }
            />
            <InfoRow label="Email" value={email} />
            <InfoRow label="Campus" value={profile?.campus ?? 'Not set'} />
            <InfoRow
              label="Program"
              value={profile !== undefined && profile.program.length > 0 ? profile.program : 'Not set'}
            />
            <InfoRow
              label="Year level"
              value={
                profile !== undefined && profile.yearLevel.length > 0
                  ? profile.yearLevel
                  : 'Not set'
              }
            />
            <InfoRow
              label="Bio"
              value={
                profile !== undefined && profile.bio.length > 0 ? profile.bio : 'No bio yet'
              }
              last
            />

            <PrimaryButton
              label="Edit Profile"
              variant="secondary"
              icon="create-outline"
              onPress={startEditing}
              style={styles.spaced}
            />
            <PrimaryButton
              label="My Bookings"
              variant="ghost"
              icon="calendar-outline"
              onPress={() => navigation.navigate('MainTabs', { screen: 'MyBookings' })}
            />
            <PrimaryButton
              label="Logout"
              variant="danger"
              icon="log-out-outline"
              onPress={handleLogout}
            />
          </View>
        )}

        <View style={[styles.card, cardShadow]}>
          <Text style={styles.cardTitle}>About TutorHub</Text>
          <Text style={styles.body}>
            TutorHub connects USTP Villanueva Campus students with peer tutors. Browse sessions,
            check the schedule and book a slot that fits your study plan.
          </Text>
          <Text style={styles.smallNote}>
            Your profile, photo and bookings are saved in your Supabase account, so they follow
            you to any phone you sign in on.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({
  label,
  value,
  last = false,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View style={[styles.row, !last && styles.rowBorder]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.navy,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    backgroundColor: colors.background,
  },
  header: {
    alignItems: 'center',
    backgroundColor: colors.navy,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    marginHorizontal: -spacing.lg,
    marginTop: -spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  name: {
    marginTop: spacing.md,
    fontSize: typography.heading + 2,
    fontWeight: '800',
    color: colors.textOnNavy,
    textAlign: 'center',
  },
  meta: {
    marginTop: spacing.xs,
    fontSize: typography.small,
    color: colors.textOnNavyMuted,
  },
  campus: {
    marginTop: 2,
    fontSize: typography.tiny,
    color: colors.textOnNavyMuted,
  },
  uploading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  uploadingText: {
    fontSize: typography.tiny,
    fontWeight: '700',
    color: colors.textOnNavy,
  },
  photoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  photoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.navySoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  photoButtonOutline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.navySoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  photoLabel: {
    fontSize: typography.tiny,
    fontWeight: '700',
    color: colors.textOnNavy,
  },
  photoOutlineLabel: {
    fontSize: typography.tiny,
    fontWeight: '700',
    color: colors.textOnNavyMuted,
  },
  pressed: {
    opacity: 0.8,
  },
  loading: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: typography.small,
    color: colors.textMuted,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  cardTitle: {
    fontSize: typography.body,
    fontWeight: '800',
    color: colors.text,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  label: {
    fontSize: typography.small,
    color: colors.textMuted,
  },
  value: {
    flexShrink: 1,
    textAlign: 'right',
    fontSize: typography.small,
    fontWeight: '600',
    color: colors.text,
  },
  body: {
    fontSize: typography.small,
    lineHeight: 21,
    color: colors.textMuted,
  },
  smallNote: {
    marginTop: spacing.md,
    fontSize: typography.tiny,
    lineHeight: 17,
    color: colors.textMuted,
  },
  spaced: {
    marginTop: spacing.md,
  },
});
