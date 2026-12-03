import { describe, expect, it } from 'vitest';
import {
  INITIAL_STATE,
  applyOperator,
  calculate,
  clearCalculator,
  evaluate,
  inputDecimal,
  inputDigit,
} from './calculator.js';

function runSequence(actions) {
  return actions.reduce((state, action) => {
    if (action === 'C') return clearCalculator();
    if (action === '=') return evaluate(state);
    if (action === '.') return inputDecimal(state);
    if (['+', '-', '*', '/'].includes(action)) return applyOperator(state, action);
    return inputDigit(state, action);
  }, INITIAL_STATE);
}

describe('calculate', () => {
  it('performs basic arithmetic operations', () => {
    expect(calculate(12, 3, '+')).toBe(15);
    expect(calculate(12, 3, '-')).toBe(9);
    expect(calculate(12, 3, '*')).toBe(36);
    expect(calculate(12, 3, '/')).toBe(4);
  });

  it('returns null when dividing by zero or using an unknown operator', () => {
    expect(calculate(10, 0, '/')).toBeNull();
    expect(calculate(10, 2, '%')).toBeNull();
  });
});

describe('calculator state transitions', () => {
  it('builds numbers and prevents leading zeros', () => {
    const state = runSequence(['0', '0', '4', '2']);
    expect(state.display).toBe('42');
  });

  it('handles decimal input without allowing duplicate decimal points', () => {
    const state = runSequence(['3', '.', '1', '.', '4']);
    expect(state.display).toBe('3.14');

    const leadingDecimal = runSequence(['.']);
    expect(leadingDecimal.display).toBe('0.');
  });

  it('evaluates add, subtract, multiply, and divide sequences', () => {
    expect(runSequence(['7', '+', '8', '=']).display).toBe('15');
    expect(runSequence(['9', '-', '4', '=']).display).toBe('5');
    expect(runSequence(['6', '*', '7', '=']).display).toBe('42');
    expect(runSequence(['8', '4', '/', '2', '=']).display).toBe('42');
  });

  it('handles decimal arithmetic accurately', () => {
    expect(runSequence(['0', '.', '1', '+', '0', '.', '2', '=']).display).toBe('0.3');
    expect(runSequence(['1', '.', '5', '*', '2', '.', '5', '=']).display).toBe('3.75');
  });

  it('supports chained operations and operator replacement', () => {
    expect(runSequence(['2', '+', '3', '*', '4', '=']).display).toBe('20');
    expect(runSequence(['9', '+', '-', '4', '=']).display).toBe('5');
  });

  it('starts a fresh operand with decimal after an operator', () => {
    const state = runSequence(['5', '+', '.', '5', '=']);
    expect(state.display).toBe('5.5');
  });

  it('handles division by zero with Error and resets on clear or digit', () => {
    const errored = runSequence(['8', '/', '0', '=']);
    expect(errored.display).toBe('Error');
    expect(errored.error).toBe(true);

    const cleared = clearCalculator();
    expect(cleared).toEqual(INITIAL_STATE);

    const recovered = inputDigit(errored, '5');
    expect(recovered.display).toBe('5');
    expect(recovered.error).toBe(false);
  });

  it('clears ongoing calculations cleanly', () => {
    const state = runSequence(['1', '2', '+', '3', 'C']);
    expect(state).toEqual(INITIAL_STATE);
  });

  it('ignores evaluate when no operator is pending', () => {
    const state = runSequence(['4', '2', '=']);
    expect(state.display).toBe('42');
  });
});
