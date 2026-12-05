import { describe, expect, it } from 'vitest';
import {
  INITIAL_STATE,
  calculateTip,
  evaluateTipState,
  formatCurrency,
  roundCents,
  stepPeople,
} from './tipCalculator.js';

describe('roundCents and formatCurrency', () => {
  it('rounds floating-point edge cases cleanly', () => {
    expect(roundCents(0.1 + 0.2)).toBe(0.3);
    expect(roundCents(1.005)).toBe(1.01);
    expect(roundCents(-0)).toBe(0);
    expect(roundCents(Number.NaN)).toBe(0);
  });

  it('formats numbers as USD currency', () => {
    expect(formatCurrency(0)).toBe('$0.00');
    expect(formatCurrency(1234.5)).toBe('$1,234.50');
    expect(formatCurrency(Number.NaN)).toBe('$0.00');
  });
});

describe('calculateTip', () => {
  it('calculates tip, total, and per-person split accurately', () => {
    expect(calculateTip({ bill: 100, tipPercent: 15, people: 1 })).toEqual({
      tipAmount: 15,
      totalAmount: 115,
      tipPerPerson: 15,
      totalPerPerson: 115,
    });

    expect(calculateTip({ bill: 84.5, tipPercent: 20, people: 4 })).toEqual({
      tipAmount: 16.9,
      totalAmount: 101.4,
      tipPerPerson: 4.23,
      totalPerPerson: 25.35,
    });
  });

  it('supports 0 bill or 0% tip', () => {
    expect(calculateTip({ bill: 0, tipPercent: 18, people: 2 })).toEqual({
      tipAmount: 0,
      totalAmount: 0,
      tipPerPerson: 0,
      totalPerPerson: 0,
    });

    expect(calculateTip({ bill: 50, tipPercent: 0, people: 2 })).toEqual({
      tipAmount: 0,
      totalAmount: 50,
      tipPerPerson: 0,
      totalPerPerson: 25,
    });
  });

  it('handles decimal tip percentages and uneven splits', () => {
    expect(calculateTip({ bill: 10, tipPercent: 15, people: 3 })).toEqual({
      tipAmount: 1.5,
      totalAmount: 11.5,
      tipPerPerson: 0.5,
      totalPerPerson: 3.83,
    });

    expect(calculateTip({ bill: 40, tipPercent: 12.5, people: 2 })).toEqual({
      tipAmount: 5,
      totalAmount: 45,
      tipPerPerson: 2.5,
      totalPerPerson: 22.5,
    });
  });

  it('returns null for invalid inputs', () => {
    expect(calculateTip({ bill: -10, tipPercent: 15, people: 1 })).toBeNull();
    expect(calculateTip({ bill: 50, tipPercent: -5, people: 1 })).toBeNull();
    expect(calculateTip({ bill: 50, tipPercent: 15, people: 0 })).toBeNull();
    expect(calculateTip({ bill: 50, tipPercent: 15, people: 2.5 })).toBeNull();
    expect(calculateTip({ bill: Number.NaN, tipPercent: 15, people: 1 })).toBeNull();
  });
});

describe('evaluateTipState', () => {
  it('treats blank bill or tip percentage as zero when valid', () => {
    expect(evaluateTipState(INITIAL_STATE)).toEqual({
      valid: true,
      errors: {},
      result: {
        tipAmount: 0,
        totalAmount: 0,
        tipPerPerson: 0,
        totalPerPerson: 0,
      },
    });

    const blankTip = evaluateTipState({ bill: '60', tipPercent: '', people: '3' });
    expect(blankTip.valid).toBe(true);
    expect(blankTip.result).toEqual({
      tipAmount: 0,
      totalAmount: 60,
      tipPerPerson: 0,
      totalPerPerson: 20,
    });
  });

  it('reports field-level errors for invalid string inputs', () => {
    const evaluated = evaluateTipState({
      bill: '-25',
      tipPercent: 'abc',
      people: '0',
    });

    expect(evaluated.valid).toBe(false);
    expect(evaluated.errors.bill).toBeTruthy();
    expect(evaluated.errors.tipPercent).toBeTruthy();
    expect(evaluated.errors.people).toBeTruthy();
    expect(evaluated.result).toEqual({
      tipAmount: 0,
      totalAmount: 0,
      tipPerPerson: 0,
      totalPerPerson: 0,
    });
  });
});

describe('stepPeople', () => {
  it('increments and decrements while enforcing a minimum of 1', () => {
    expect(stepPeople('1', 1)).toBe('2');
    expect(stepPeople('3', -1)).toBe('2');
    expect(stepPeople('1', -1)).toBe('1');
    expect(stepPeople('', 1)).toBe('2');
  });
});
