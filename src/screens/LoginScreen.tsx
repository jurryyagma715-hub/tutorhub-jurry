import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FormField } from '@/components/FormField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useAuth } from '@/data/auth';
import type { RootStackParamList } from '@/navigation/types';
import { validateEmail, validatePassword } from '@/utils/validation';
import { cardShadow, colors, radius, spacing, typography } from '@/utils/theme';

type LoginScreenProps = NativeStackScreenProps<RootStackParamList, 'Login'>;

type LoginErrors = {
  email?: string;
  password?: string;
};

export function LoginScreen({ navigation, route }: LoginScreenProps) {
  const { signIn, isAuthenticating } = useAuth();
  const [email, setEmail] = useState(route.params?.email ?? '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const handleEmailChange = useCallback((value: string) => {
    setEmail(value);
    setFormError(null);
    setErrors((current) => ({ ...current, email: undefined }));
  }, []);

  const handlePasswordChange = useCallback((value: string) => {
    setPassword(value);
    setFormError(null);
    setErrors((current) => ({ ...current, password: undefined }));
  }, []);

  const handleSubmit = useCallback(async () => {
    const nextErrors: LoginErrors = {
      email: validateEmail(email),
      password: validatePassword(password),
    };

    setErrors(nextErrors);

    if (nextErrors.email !== undefined || nextErrors.password !== undefined) {
      return;
    }

    try {
      await signIn(email, password);
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Sign in failed. Please try again.',
      );
    }
  }, [email, password, signIn]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brandBlock}>
            <View style={styles.logo}>
              <Ionicons name="school" size={36} color={colors.navy} />
            </View>
            <Text style={styles.brand}>TutorHub</Text>
            <Text style={styles.tagline}>Peer tutoring at USTP Villanueva Campus</Text>
          </View>

          <View style={[styles.card, cardShadow]}>
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>Sign in to book a peer tutor.</Text>

            {formError !== null ? (
              <View style={styles.banner}>
                <Ionicons name="alert-circle" size={18} color={colors.danger} />
                <Text style={styles.bannerText}>{formError}</Text>
              </View>
            ) : null}

            <FormField
              testID="login-email"
              label="Email"
              value={email}
              onChangeText={handleEmailChange}
              placeholder="juan@ustp.edu.ph"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              error={errors.email}
            />

            <FormField
              testID="login-password"
              label="Password"
              value={password}
              onChangeText={handlePasswordChange}
              placeholder="Enter your password"
              autoCapitalize="none"
              autoComplete="password"
              secureTextEntry={!showPassword}
              error={errors.password}
              returnKeyType="go"
              onSubmitEditing={() => {
                void handleSubmit();
              }}
              rightAccessory={
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                  onPress={() => setShowPassword((current) => !current)}
                  hitSlop={8}
                >
                  <Ionicons
                    name={showPassword ? 'eye-off' : 'eye'}
                    size={20}
                    color={colors.textMuted}
                  />
                </Pressable>
              }
            />

            <PrimaryButton
              testID="login-submit"
              label="Sign In"
              onPress={() => {
                void handleSubmit();
              }}
              loading={isAuthenticating}
            />

            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('Register')}
              style={styles.switchRow}
            >
              <Text style={styles.switchText}>New here? </Text>
              <Text style={styles.switchLink}>Create an account</Text>
            </Pressable>
          </View>

          <View style={styles.notice}>
            <Ionicons name="lock-closed-outline" size={16} color={colors.textOnNavyMuted} />
            <Text style={styles.noticeText}>
              Sign in with the account you created in TutorHub. Your bookings stay with your
              account on every phone you use.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.navy,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  brandBlock: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  logo: {
    width: 76,
    height: 76,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  brand: {
    fontSize: typography.title + 6,
    fontWeight: '800',
    color: colors.textOnNavy,
    letterSpacing: 0.4,
  },
  tagline: {
    marginTop: spacing.xs,
    fontSize: typography.small,
    color: colors.textOnNavyMuted,
    textAlign: 'center',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  title: {
    fontSize: typography.title,
    fontWeight: '800',
    color: colors.text,
  },
  subtitle: {
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
    fontSize: typography.small,
    color: colors.textMuted,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  bannerText: {
    flex: 1,
    fontSize: typography.small,
    color: colors.danger,
    lineHeight: 19,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.lg,
    paddingVertical: spacing.sm,
  },
  switchText: {
    fontSize: typography.small,
    color: colors.textMuted,
  },
  switchLink: {
    fontSize: typography.small,
    fontWeight: '800',
    color: colors.navySoft,
  },
  notice: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
    marginTop: spacing.lg,
    paddingHorizontal: spacing.sm,
  },
  noticeText: {
    flex: 1,
    fontSize: typography.tiny,
    lineHeight: 17,
    color: colors.textOnNavyMuted,
  },
});
