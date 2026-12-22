import type { ReactNode } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
} from 'react-native';

import { colors, radius, spacing, typography } from '@/utils/theme';

type FormFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  error?: string;
  hint?: string;
  keyboardType?: KeyboardTypeOptions;
  maxLength?: number;
  multiline?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoComplete?: 'email' | 'password' | 'name' | 'off';
  secureTextEntry?: boolean;
  editable?: boolean;
  rightAccessory?: ReactNode;
  testID?: string;
  returnKeyType?: 'done' | 'next' | 'go' | 'search';
  onSubmitEditing?: () => void;
};

export function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  hint,
  keyboardType = 'default',
  maxLength,
  multiline = false,
  autoCapitalize = 'sentences',
  autoComplete = 'off',
  secureTextEntry = false,
  editable = true,
  rightAccessory,
  testID,
  returnKeyType,
  onSubmitEditing,
}: FormFieldProps) {
  const hasError = error !== undefined && error.length > 0;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputRow, hasError && styles.inputError, !editable && styles.readOnly]}>
        <TextInput
          testID={testID}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          keyboardType={keyboardType}
          maxLength={maxLength}
          multiline={multiline}
          editable={editable}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          autoCorrect={false}
          secureTextEntry={secureTextEntry}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          style={[styles.input, multiline && styles.inputMultiline]}
          accessibilityLabel={label}
        />
        {rightAccessory !== null && rightAccessory !== undefined ? (
          <View style={styles.accessory}>{rightAccessory}</View>
        ) : null}
      </View>
      {hasError ? (
        <Text style={styles.error}>{error}</Text>
      ) : hint !== undefined && hint.length > 0 ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: typography.small,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.field,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  input: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
    fontSize: typography.body,
    color: colors.text,
  },
  inputMultiline: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: colors.danger,
    backgroundColor: '#FEF2F2',
  },
  readOnly: {
    backgroundColor: '#EEF2F7',
  },
  accessory: {
    paddingRight: spacing.md,
  },
  error: {
    marginTop: spacing.sm,
    fontSize: typography.small,
    color: colors.danger,
  },
  hint: {
    marginTop: spacing.sm,
    fontSize: typography.small,
    color: colors.textMuted,
  },
});
