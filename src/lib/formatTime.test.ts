import { describe, it, expect } from 'vitest';
import { formatMinutesFriendly } from './formatTime';

describe('formatMinutesFriendly utility', () => {
  it('should return "0m" for non-positive or undefined minutes', () => {
    expect(formatMinutesFriendly(0)).toBe('0m');
    expect(formatMinutesFriendly(-15)).toBe('0m');
    expect(formatMinutesFriendly(undefined as unknown as number)).toBe('0m');
  });

  it('should format minutes under 1 hour correctly', () => {
    expect(formatMinutesFriendly(15)).toBe('15m');
    expect(formatMinutesFriendly(45)).toBe('45m');
    expect(formatMinutesFriendly(59)).toBe('59m');
  });

  it('should format exact hours without remaining minutes', () => {
    expect(formatMinutesFriendly(60)).toBe('1h');
    expect(formatMinutesFriendly(120)).toBe('2h');
    expect(formatMinutesFriendly(300)).toBe('5h');
  });

  it('should format hours and minutes combined', () => {
    expect(formatMinutesFriendly(75)).toBe('1h 15m');
    expect(formatMinutesFriendly(90)).toBe('1h 30m');
    expect(formatMinutesFriendly(150)).toBe('2h 30m');
  });
});
