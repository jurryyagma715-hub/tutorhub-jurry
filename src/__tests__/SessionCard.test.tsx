import { fireEvent, render } from '@testing-library/react-native';

import { SessionCard } from '@/components/SessionCard';
import { TEST_SESSIONS } from '@/testSupport/sessions';

const session = { ...TEST_SESSIONS[0]!, schedule: 'Mon, 21 Dec · 1:00 PM - 3:00 PM' };

describe('SessionCard', () => {
  it('shows the subject, tutor, category, schedule and initial', async () => {
    const screen = await render(<SessionCard session={session} onPress={jest.fn()} />);

    expect(screen.getByText('Data Structures')).toBeTruthy();
    expect(screen.getByText('Ana Cruz · BSIT 4')).toBeTruthy();
    expect(screen.getByText('Programming')).toBeTruthy();
    expect(screen.getByText('Mon, 21 Dec · 1:00 PM - 3:00 PM')).toBeTruthy();
    expect(screen.getByText('D')).toBeTruthy();
  });

  it('hides the Booked badge for open sessions', async () => {
    const screen = await render(<SessionCard session={session} onPress={jest.fn()} />);

    expect(screen.queryByText('Booked')).toBeNull();
    expect(screen.getByText('10 seats left')).toBeTruthy();
  });

  it('shows the Booked badge and waitlist note for full sessions', async () => {
    const screen = await render(
      <SessionCard session={{ ...session, booked: true }} onPress={jest.fn()} />,
    );

    expect(screen.getByText('Booked')).toBeTruthy();
    expect(screen.getByText('Waitlist only')).toBeTruthy();
  });

  it('calls onPress when tapped', async () => {
    const onPress = jest.fn();
    const screen = await render(<SessionCard session={session} onPress={onPress} />);

    await fireEvent.press(screen.getByLabelText('Data Structures, tutor Ana Cruz'));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
