import { fireEvent, render, waitFor } from '@testing-library/react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AuthProvider } from '@/data/auth';
import type { RootStackParamList } from '@/navigation/types';
import { LoginScreen } from '@/screens/LoginScreen';

type LoginProps = NativeStackScreenProps<RootStackParamList, 'Login'>;

const navigation = { navigate: jest.fn() } as unknown as LoginProps['navigation'];
const route = { key: 'Login', name: 'Login' } as unknown as LoginProps['route'];

function renderLogin() {
  return render(
    <AuthProvider>
      <LoginScreen navigation={navigation} route={route} />
    </AuthProvider>,
  );
}

describe('LoginScreen', () => {
  it('shows required field errors when the form is empty', async () => {
    const screen = await renderLogin();

    await fireEvent.press(screen.getByTestId('login-submit'));

    await waitFor(() => {
      expect(screen.getByText('Email is required.')).toBeTruthy();
    });
    expect(screen.getByText('Password is required.')).toBeTruthy();
  });

  it('shows a friendly message for an invalid email', async () => {
    const screen = await renderLogin();

    await fireEvent.changeText(screen.getByTestId('login-email'), 'not-an-email');
    await fireEvent.changeText(screen.getByTestId('login-password'), 'secret1');
    await fireEvent.press(screen.getByTestId('login-submit'));

    await waitFor(() => {
      expect(screen.getByText('Enter a valid email, like juan@ustp.edu.ph.')).toBeTruthy();
    });
  });

  it('shows a friendly message for a short password', async () => {
    const screen = await renderLogin();

    await fireEvent.changeText(screen.getByTestId('login-email'), 'ana@ustp.edu.ph');
    await fireEvent.changeText(screen.getByTestId('login-password'), '123');
    await fireEvent.press(screen.getByTestId('login-submit'));

    await waitFor(() => {
      expect(screen.getByText('Password must be at least 6 characters.')).toBeTruthy();
    });
  });

  it('toggles the password visibility', async () => {
    const screen = await renderLogin();

    expect(screen.getByTestId('login-password').props.secureTextEntry).toBe(true);

    await fireEvent.press(screen.getByLabelText('Show password'));

    expect(screen.getByTestId('login-password').props.secureTextEntry).toBe(false);
    expect(screen.getByLabelText('Hide password')).toBeTruthy();
  });
});
