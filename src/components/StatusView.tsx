import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/utils/theme';

type StatusViewProps = {
  title: string;
  message: string;
  icon?: string;
  tone?: 'neutral' | 'error';
  actionLabel?: string;
  onAction?: () => void;
};

/** Reusable empty, error and loading status block used by list screens. */
export function StatusView({
  title,
  message,
  icon,
  tone = 'neutral',
  actionLabel,
  onAction,
}: StatusViewProps) {
  return (
    <View style={styles.container}>
      {icon !== undefined ? <Text style={styles.icon}>{icon}</Text> : null}
      <Text style={[styles.title, tone === 'error' && styles.titleError]}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel !== undefined && onAction !== undefined ? (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
        >
          <Text style={styles.actionLabel}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  icon: {
    fontSize: 32,
    marginBottom: spacing.md,
  },
  title: {
    fontSize: typography.heading,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  titleError: {
    color: colors.danger,
  },
  message: {
    fontSize: typography.small,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  action: {
    marginTop: spacing.lg,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.navy,
  },
  actionPressed: {
    opacity: 0.85,
  },
  actionLabel: {
    fontSize: typography.small,
    fontWeight: '800',
    color: colors.textOnNavy,
  },
});
