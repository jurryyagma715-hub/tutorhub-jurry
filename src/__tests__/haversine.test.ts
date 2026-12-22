import {
  CHECK_IN_RADIUS_METERS,
  formatDistance,
  haversineDistance,
  isWithinCheckInRadius,
} from '@/utils/haversine';

const CAMPUS = { latitude: 8.58342, longitude: 125.08355 };

describe('haversineDistance', () => {
  it('returns zero for the same point', () => {
    expect(haversineDistance(CAMPUS, CAMPUS)).toBe(0);
  });

  it('measures about 111 meters for 0.001 degrees of latitude', () => {
    const distance = haversineDistance(CAMPUS, {
      latitude: CAMPUS.latitude + 0.001,
      longitude: CAMPUS.longitude,
    });

    expect(distance).toBeGreaterThan(110);
    expect(distance).toBeLessThan(113);
  });

  it('measures a known city distance', () => {
    const manila = { latitude: 14.5995, longitude: 120.9842 };
    const cebu = { latitude: 10.3157, longitude: 123.8854 };
    const distance = haversineDistance(manila, cebu);

    expect(distance).toBeGreaterThan(560_000);
    expect(distance).toBeLessThan(600_000);
  });
});

describe('check-in radius', () => {
  it('accepts 200 meters and rejects more', () => {
    expect(CHECK_IN_RADIUS_METERS).toBe(200);
    expect(isWithinCheckInRadius(199)).toBe(true);
    expect(isWithinCheckInRadius(200)).toBe(true);
    expect(isWithinCheckInRadius(201)).toBe(false);
  });

  it('formats meters and kilometers', () => {
    expect(formatDistance(45.6)).toBe('46 m');
    expect(formatDistance(1250)).toBe('1.3 km');
  });
});
