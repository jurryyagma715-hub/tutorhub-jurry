import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FormField } from '@/components/FormField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { StatusView } from '@/components/StatusView';
import { useAuth } from '@/data/auth';
import { useCreateBooking } from '@/hooks/useBookings';
import { useSessionQuery } from '@/hooks/useSessions';
import type { RootStackParamList } from '@/navigation/types';
import { colors, radius, spacing, typography } from '@/utils/theme';
import { STUDENT_ID_LENGTH, validateStudentId, validateTopic } from '@/utils/validation';

type BookSessionProps = NativeStackScreenProps<RootStackParamList, 'BookSession'>;

type FormErrors = {
  studentId?: string;
  topic?: string;
};

export function BookSessionScreen({ navigation, route }: BookSessionProps) {
  const sessionQuery = useSessionQuery(route.params.sessionId);
  const createBooking = useCreateBooking();
  const { user } = useAuth();
  const profileStudentId = user?.studentId ?? '';

  const [studentId, setStudentId] = useState(profileStudentId);
  const [topic, setTopic] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const session = sessionQuery.data;

  const handleStudentIdChange = useCallback((value: string) => {
    setStudentId(value.replace(/[^0-9]/g, '').slice(0, STUDENT_ID_LENGTH));
    setFormError(null);
    setErrors((current) => ({ ...current, studentId: undefined }));
  }, []);

  const handleTopicChange = useCallback((value: string) => {
    setTopic(value);
    setFormError(null);
    setErrors((current) => ({ ...current, topic: undefined }));
  }, []);

  const handleSubmit = useCallback(async () => {
    const nextErrors: FormErrors = {
      studentId: validateStudentId(studentId),
      topic: validateTopic(topic),
    };

    setErrors(nextErrors);

    if (nextErrors.studentId !== undefined || nextErrors.topic !== undefined) {
      return;
    }

    if (session === undefined) {
      return;
    }

    setFormError(null);

    try {
      const result = await createBooking.mutateAsync({
        session,
        topic: topic.trim(),
        studentId,
      });

      if (!result.ok) {
        setFormError(result.message);
        return;
      }

      Alert.alert(
        'Booking confirmed',
        `You booked ${session.subject} with ${session.tutor}. Find it in My Bookings.`,
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Could not save the booking. Try again.',
      );
    }
  }, [studentId, topic, session, createBooking, navigation]);

  if (sessionQuery.isLoading) {
    return (
      <SafeAreaView style={styles.screen} edges={['bottom']}>
        <View style={styles.centered}>
          <ActivityIndicator color={colors.navy} />
        </View>
      </SafeAreaView>
    );
  }

  if (session === undefined) {
    return (
      <SafeAreaView style={styles.screen} edges={['bottom']}>
        <View style={styles.content}>
          <StatusView
            tone="error"
            title="Session not found"
            message="This tutoring session is no longer available."
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.summary}>
            <View style={[styles.summaryDot, { backgroundColor: session.color }]} />
            <View style={styles.summaryText}>
              <Text style={styles.summarySubject}>{session.subject}</Text>
              <Text style={styles.summaryMeta}>
                {session.tutor} · {session.schedule}
              </Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Your details</Text>

          {formError !== null ? (
            <View style={styles.banner}>
              <Text style={styles.bannerText}>{formError}</Text>
            </View>
          ) : null}

          <FormField
            label="Student ID"
            value={studentId}
            onChangeText={handleStudentIdChange}
            placeholder="e.g. 2023123456"
            hint="Exactly 10 digits."
            keyboardType="number-pad"
            maxLength={STUDENT_ID_LENGTH}
            error={errors.studentId}
          />

          <FormField
            label="Topic"
            value={topic}
            onChangeText={handleTopicChange}
            placeholder="What do you need help with?"
            hint="At least 5 characters."
            multiline
            maxLength={200}
            error={errors.topic}
          />

          <PrimaryButton
            label="Confirm Booking"
            onPress={() => {
              void handleSubmit();
            }}
            loading={createBooking.isPending}
          />
          <Text style={styles.note}>
            Your booking is saved to your account. A reminder is set 30 minutes before the
            session when notifications are allowed.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  summaryDot: {
    width: 14,
    height: 14,
    borderRadius: radius.pill,
    marginRight: spacing.md,
  },
  summaryText: {
    flex: 1,
  },
  summarySubject: {
    fontSize: typography.body,
    fontWeight: '700',
    color: colors.text,
  },
  summaryMeta: {
    marginTop: spacing.xs,
    fontSize: typography.small,
    color: colors.textMuted,
  },
  sectionTitle: {
    fontSize: typography.heading,
    fontWeight: '800',
    color: colors.text,
    marginBottom: spacing.lg,
  },
  banner: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  bannerText: {
    fontSize: typography.small,
    color: colors.danger,
    lineHeight: 19,
  },
  note: {
    marginTop: spacing.md,
    fontSize: typography.small,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
