import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { TutoringSession } from '@/types/tutoring';
import { cardShadow, colors, radius, spacing, typography } from '@/utils/theme';

type SessionCardProps = {
  session: TutoringSession;
  onPress: () => void;
};

/**
 * Reusable session card. Memoised because the list re-renders on every search
 * keystroke while most cards stay the same.
 */
function SessionCardComponent({ session, onPress }: SessionCardProps) {
  const initial = session.subject.charAt(0).toUpperCase();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${session.subject}, tutor ${session.tutor}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, cardShadow, pressed && styles.cardPressed]}
    >
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: session.color }]}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>

        <View style={styles.headerText}>
          <Text style={styles.subject} numberOfLines={1}>
            {session.subject}
          </Text>
          <Text style={styles.tutor} numberOfLines={1}>
            {session.tutor} · {session.program}
          </Text>
        </View>

        {session.booked ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Booked</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.categoryRow}>
        <View style={[styles.categoryDot, { backgroundColor: session.color }]} />
        <Text style={styles.category}>{session.category}</Text>
      </View>

      <Text style={styles.schedule}>{session.schedule}</Text>
      <Text style={styles.description} numberOfLines={2}>
        {session.description}
      </Text>

      <View style={styles.footer}>
        <Text style={styles.room}>{session.room}</Text>
        <Text style={styles.seats}>
          {session.booked ? 'Waitlist only' : `${session.seats} seats left`}
        </Text>
      </View>
    </Pressable>
  );
}

export const SessionCard = memo(SessionCardComponent);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.995 }],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.textOnNavy,
    fontSize: typography.heading,
    fontWeight: '800',
  },
  headerText: {
    flex: 1,
    marginLeft: spacing.md,
    marginRight: spacing.sm,
  },
  subject: {
    fontSize: typography.heading,
    fontWeight: '700',
    color: colors.text,
  },
  tutor: {
    marginTop: 2,
    fontSize: typography.small,
    color: colors.textMuted,
  },
  badge: {
    backgroundColor: colors.successSoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: typography.tiny,
    fontWeight: '800',
    color: colors.success,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
    marginRight: spacing.sm,
  },
  category: {
    fontSize: typography.small,
    fontWeight: '700',
    color: colors.navySoft,
  },
  schedule: {
    marginTop: spacing.sm,
    fontSize: typography.small,
    color: colors.textMuted,
  },
  description: {
    marginTop: spacing.sm,
    fontSize: typography.body,
    lineHeight: 21,
    color: colors.text,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  room: {
    fontSize: typography.small,
    fontWeight: '600',
    color: colors.textMuted,
  },
  seats: {
    fontSize: typography.small,
    fontWeight: '700',
    color: colors.navy,
  },
});
