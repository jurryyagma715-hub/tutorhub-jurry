import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/utils/theme';

/** Shown while the saved session is read from the device. */
export function SplashScreen() {
  return (
    <View style={styles.screen}>
      <View style={styles.logo}>
        <Ionicons name="school" size={44} color={colors.navy} />
      </View>
      <Text style={styles.brand}>TutorHub</Text>
      <Text style={styles.tagline}>USTP Villanueva Campus · Peer Tutoring</Text>
      <ActivityIndicator style={styles.spinner} color={colors.textOnNavyMuted} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  logo: {
    width: 92,
    height: 92,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  brand: {
    fontSize: typography.title + 8,
    fontWeight: '800',
    color: colors.textOnNavy,
    letterSpacing: 0.5,
  },
  tagline: {
    marginTop: spacing.sm,
    fontSize: typography.small,
    color: colors.textOnNavyMuted,
    textAlign: 'center',
  },
  spinner: {
    marginTop: spacing.xxl,
  },
});
