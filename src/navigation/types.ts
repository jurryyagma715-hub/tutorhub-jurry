import type { NavigatorScreenParams } from '@react-navigation/native';

export type MainTabsParamList = {
  Sessions: undefined;
  MyBookings: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  /** Login accepts an optional email so Register can fill the field. */
  Login: { email?: string } | undefined;
  Register: undefined;
  MainTabs: NavigatorScreenParams<MainTabsParamList> | undefined;
  /** Only the id is passed; the screen reads the session from the service. */
  SessionDetails: { sessionId: number };
  /** Only the id is passed; the screen reads the session from the service. */
  BookSession: { sessionId: number };
};

export type AuthStackParamList = Pick<RootStackParamList, 'Splash' | 'Login' | 'Register'>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
