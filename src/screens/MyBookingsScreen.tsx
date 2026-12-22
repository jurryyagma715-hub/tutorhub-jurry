import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/PrimaryButton';
import { StatusView } from '@/components/StatusView';
import { useBookingsQuery, useCancelBooking } from '@/hooks/useBookings';
import { useSessionsQuery } from '@/hooks/useSessions';
import type { RootStackParamList } from '@/navigation/types';
import type { Booking } from '@/types/tutoring';
import { cardShadow, colors, radius, spacing, typography } from '@/utils/theme';

export function MyBookingsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { data, isLoading, isError, error, refetch, isRefetching } = useBookingsQuery();
  const cancelMutation = useCancelBooking();
  const sessionsQuery = useSessionsQuery();

  const bookings = data ?? [];
  const sessions = sessionsQuery.data ?? [];
  const confirmed = bookings.filter((booking) => booking.status === 'confirmed');

  const findSession = useCallback(
    (sessionId: number) => sessions.find((session) => session.id === sessionId),
    [sessions],
  );

  const handleCancel = useCallback(
    (booking: Booking) => {
      const session = findSession(booking.sessionId);

      Alert.alert(
        'Cancel booking?',
        `${session?.subject ?? 'This session'} will be removed from your bookings and its reminder is cleared.`,
        [
          { text: 'Keep booking', style: 'cancel' },
          {
            text: 'Cancel booking',
            style: 'destructive',
            onPress: () => cancelMutation.mutate(booking),
          },
        ],
      );
    },
    [cancelMutation, findSession],
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>My Bookings</Text>
        <Text style={styles.subtitle}>
          {confirmed.length} {confirmed.length === 1 ? 'confirmed booking' : 'confirmed bookings'}
        </Text>
      </View>

      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={colors.navy} />
          <Text style={styles.loadingText}>Loading your bookings…</Text>
        </View>
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshing={isRefetching || sessionsQuery.isRefetching}
          onRefresh={() => {
            void refetch();
            void sessionsQuery.refetch();
          }}
          renderItem={({ item }) => {
            const session = findSession(item.sessionId);
            const cancelled = item.status === 'cancelled';

            return (
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  navigation.navigate('SessionDetails', { sessionId: item.sessionId })
                }
                style={({ pressed }) => [
                  styles.card,
                  cardShadow,
                  cancelled && styles.cardCancelled,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.cardTop}>
                  <Ionicons
                    name={cancelled ? 'close-circle' : 'checkmark-circle'}
                    size={20}
                    color={cancelled ? colors.danger : colors.success}
                  />
                  <Text style={styles.subject} numberOfLines={1}>
                    {session?.subject ?? 'Tutoring session'}
                  </Text>
                  {cancelled ? (
                    <View style={styles.cancelledBadge}>
                      <Text style={styles.cancelledText}>Cancelled</Text>
                    </View>
                  ) : null}
                </View>

                <Text style={styles.meta}>Tutor: {session?.tutor ?? 'Tutor'}</Text>
                <Text style={styles.meta}>Schedule: {session?.schedule ?? 'To be announced'}</Text>
                <Text style={styles.meta} numberOfLines={2}>
                  Topic: {item.topic}
                </Text>
                <Text style={styles.meta}>Student ID: {item.studentId}</Text>
                {item.checkedInAt !== null ? (
                  <Text style={styles.checkedIn}>Checked in on site ✓</Text>
                ) : null}

                {!cancelled ? (
                  <PrimaryButton
                    label="Cancel Booking"
                    variant="danger"
                    onPress={() => handleCancel(item)}
                    loading={
                      cancelMutation.isPending && cancelMutation.variables?.id === item.id
                    }
                    style={styles.cancelButton}
                  />
                ) : null}
              </Pressable>
            );
          }}
          ListEmptyComponent={
            isError ? (
              <StatusView
                tone="error"
                icon="⚠️"
                title="Could not load bookings"
                message={error instanceof Error ? error.message : 'Please try again.'}
                actionLabel="Retry"
                onAction={() => {
                  void refetch();
                }}
              />
            ) : (
              <View>
                <StatusView
                  icon="📅"
                  title="No bookings yet"
                  message="Browse the Sessions tab and book a peer tutor to see it here."
                />
                <PrimaryButton
                  label="Browse sessions"
                  variant="secondary"
                  onPress={() => navigation.navigate('MainTabs', { screen: 'Sessions' })}
                  style={styles.emptyButton}
                />
              </View>
            )
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.navy,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
  },
  title: {
    fontSize: typography.title,
    fontWeight: '800',
    color: colors.textOnNavy,
  },
  subtitle: {
    marginTop: spacing.xs,
    fontSize: typography.small,
    color: colors.textOnNavyMuted,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: typography.small,
    color: colors.textMuted,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    flexGrow: 1,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  cardCancelled: {
    opacity: 0.75,
  },
  pressed: {
    opacity: 0.92,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  subject: {
    flex: 1,
    fontSize: typography.body,
    fontWeight: '700',
    color: colors.text,
  },
  cancelledBadge: {
    backgroundColor: '#FEE2E2',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  cancelledText: {
    fontSize: typography.tiny,
    fontWeight: '800',
    color: colors.danger,
  },
  meta: {
    marginTop: 2,
    fontSize: typography.small,
    color: colors.textMuted,
    lineHeight: 19,
  },
  checkedIn: {
    marginTop: spacing.sm,
    fontSize: typography.small,
    fontWeight: '700',
    color: colors.success,
  },
  cancelButton: {
    marginTop: spacing.md,
  },
  emptyButton: {
    marginTop: spacing.lg,
  },
});
