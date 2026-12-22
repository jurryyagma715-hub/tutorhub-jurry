import { fireEvent, render, waitFor } from '@testing-library/react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AuthProvider } from '@/data/auth';
import type { RootStackParamList } from '@/navigation/types';
import { RegisterScreen } from '@/screens/RegisterScreen';

type RegisterProps = NativeStackScreenProps<RootStackParamList, 'Register'>;

const navigation = { navigate: jest.fn() } as unknown as RegisterProps['navigation'];
const route = { key: 'Register', name: 'Register' } as unknown as RegisterProps['route'];

function renderRegister() {
  return render(
    <AuthProvider>
      <RegisterScreen navigation={navigation} route={route} />
    </AuthProvider>,
  );
}

describe('RegisterScreen', () => {
  it('shows every required field error on an empty submit', async () => {
    const screen = await renderRegister();

    await fireEvent.press(screen.getByTestId('register-submit'));

    await waitFor(() => {
      expect(screen.getByText('Full name is required.')).toBeTruthy();
    });
    expect(screen.getByText('Student ID is required.')).toBeTruthy();
    expect(screen.getByText('Email is required.')).toBeTruthy();
    expect(screen.getByText('Password is required.')).toBeTruthy();
    expect(screen.getByText('Confirm your password.')).toBeTruthy();
  });

  it('reports a mismatched confirmation and a short password', async () => {
    const screen = await renderRegister();

    await fireEvent.changeText(screen.getByTestId('register-name'), 'Ana Cruz');
    await fireEvent.changeText(screen.getByTestId('register-student-id'), '2023123456');
    await fireEvent.changeText(screen.getByTestId('register-email'), 'ana@ustp.edu.ph');
    await fireEvent.changeText(screen.getByTestId('register-password'), 'abc');
    await fireEvent.changeText(screen.getByTestId('register-confirm-password'), 'abcd');
    await fireEvent.press(screen.getByTestId('register-submit'));

    await waitFor(() => {
      expect(screen.getByText('Passwords do not match.')).toBeTruthy();
    });
    expect(screen.getByText('Password must be at least 6 characters.')).toBeTruthy();
  });

  it('keeps only digits in the student ID field', async () => {
    const screen = await renderRegister();

    await fireEvent.changeText(screen.getByTestId('register-student-id'), '20ab23-123456');

    await waitFor(() => {
      expect(screen.getByTestId('register-student-id').props.value).toBe('2023123456');
    });
  });

  it('navigates to Login from the sign in link', async () => {
    const screen = await renderRegister();

    await fireEvent.press(screen.getByText('Sign in'));

    expect(navigation.navigate).toHaveBeenCalledWith('Login');
  });
});
