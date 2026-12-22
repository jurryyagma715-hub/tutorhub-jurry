import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useState } from 'react';
import {
  Alert,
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
import { cardShadow, colors, radius, spacing, typography } from '@/utils/theme';
import {
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validatePassword,
  validateStudentId,
} from '@/utils/validation';

type RegisterScreenProps = NativeStackScreenProps<RootStackParamList, 'Register'>;

type RegisterErrors = {
  fullName?: string;
  studentId?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
};

export function RegisterScreen({ navigation }: RegisterScreenProps) {
  const { signUp, isAuthenticating } = useAuth();
  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const clearError = useCallback((field: keyof RegisterErrors) => {
    setFormError(null);
    setErrors((current) => ({ ...current, [field]: undefined }));
  }, []);

  const handleStudentIdChange = useCallback(
    (value: string) => {
      setStudentId(value.replace(/[^0-9]/g, '').slice(0, 10));
      clearError('studentId');
    },
    [clearError],
  );

  const handleSubmit = useCallback(async () => {
    const nextErrors: RegisterErrors = {
      fullName: validateFullName(fullName),
      studentId: validateStudentId(studentId),
      email: validateEmail(email),
      password: validatePassword(password),
      confirmPassword: validateConfirmPassword(password, confirmPassword),
    };

    setErrors(nextErrors);

    if (Object.values(nextErrors).some((value) => value !== undefined)) {
      return;
    }

    try {
      const result = await signUp({ fullName, studentId, email, password });

      if (result.requiresEmailConfirmation) {
        Alert.alert(
          'Confirm your email',
          'We sent a confirmation link to your email. Open it, then sign in with your password.',
          [{ text: 'Go to sign in', onPress: () => navigation.navigate('Login', { email }) }],
        );
        return;
      }

      Alert.alert('Account created', 'Your TutorHub account is ready. You are now signed in.', [
        { text: 'Continue' },
      ]);
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Could not create the account. Try again.',
      );
    }
  }, [fullName, studentId, email, password, confirmPassword, signUp, navigation]);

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
          <Text style={styles.title}>Create your account</Text>
          <Text style={styles.subtitle}>Join TutorHub to book peer tutoring sessions.</Text>

          {formError !== null ? (
            <View style={styles.banner}>
              <Ionicons name="alert-circle" size={18} color={colors.danger} />
              <Text style={styles.bannerText}>{formError}</Text>
            </View>
          ) : null}

          <View style={[styles.card, cardShadow]}>
            <FormField
              testID="register-name"
              label="Full name"
              value={fullName}
              onChangeText={(value) => {
                setFullName(value);
                clearError('fullName');
              }}
              placeholder="Juan Dela Cruz"
              autoCapitalize="words"
              autoComplete="name"
              error={errors.fullName}
            />

            <FormField
              testID="register-student-id"
              label="Student ID"
              value={studentId}
              onChangeText={handleStudentIdChange}
              placeholder="2023123456"
              keyboardType="number-pad"
              maxLength={10}
              hint="Exactly 10 digits."
              error={errors.studentId}
            />

            <FormField
              testID="register-email"
              label="Email"
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                clearError('email');
              }}
              placeholder="juan@ustp.edu.ph"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              error={errors.email}
            />

            <FormField
              testID="register-password"
              label="Password"
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                clearError('password');
              }}
              placeholder="At least 6 characters"
              autoCapitalize="none"
              autoComplete="password"
              secureTextEntry={!showPassword}
              error={errors.password}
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

            <FormField
              testID="register-confirm-password"
              label="Confirm password"
              value={confirmPassword}
              onChangeText={(value) => {
                setConfirmPassword(value);
                clearError('confirmPassword');
              }}
              placeholder="Type the password again"
              autoCapitalize="none"
              secureTextEntry={!showPassword}
              error={errors.confirmPassword}
            />

            <PrimaryButton
              testID="register-submit"
              label="Create Account"
              onPress={() => {
                void handleSubmit();
              }}
              loading={isAuthenticating}
            />

            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('Login')}
              style={styles.switchRow}
            >
              <Text style={styles.switchText}>Already have an account? </Text>
              <Text style={styles.switchLink}>Sign in</Text>
            </Pressable>
          </View>

          <Text style={styles.notice}>
            Your account is created in Supabase Auth. If email confirmation is on, confirm the
            link we send before you sign in.
          </Text>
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
    padding: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  title: {
    fontSize: typography.title,
    fontWeight: '800',
    color: colors.textOnNavy,
  },
  subtitle: {
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
    fontSize: typography.small,
    color: colors.textOnNavyMuted,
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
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
    marginTop: spacing.lg,
    fontSize: typography.tiny,
    color: colors.textOnNavyMuted,
    textAlign: 'center',
    lineHeight: 17,
  },
});
