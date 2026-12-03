const OPERATIONS = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '*': (a, b) => a * b,
  '/': (a, b) => (b === 0 ? null : a / b),
};

export const INITIAL_STATE = {
  display: '0',
  previousValue: null,
  operator: null,
  waitingForOperand: false,
  error: false,
};

/**
 * Formats a finite numeric result, trimming IEEE-754 floating-point noise.
 */
export function formatResult(value) {
  if (!Number.isFinite(value)) {
    return 'Error';
  }
  const normalized = Object.is(value, -0) ? 0 : Number(value.toPrecision(12));
  return String(normalized);
}

/**
 * Applies a binary arithmetic operator. Returns null on division by zero or unknown operator.
 */
export function calculate(left, right, operator) {
  const fn = OPERATIONS[operator];
  if (!fn) {
    return null;
  }
  return fn(left, right);
}

/**
 * Appends or starts a numeric digit on the calculator display.
 */
export function inputDigit(state, digit) {
  if (!/^[0-9]$/.test(digit)) {
    return state;
  }

  if (state.error) {
    return { ...INITIAL_STATE, display: digit };
  }

  if (state.waitingForOperand) {
    return {
      ...state,
      display: digit,
      waitingForOperand: false,
    };
  }

  return {
    ...state,
    display: state.display === '0' ? digit : `${state.display}${digit}`,
  };
}

/**
 * Inserts a decimal point into the current operand if one is not already present.
 */
export function inputDecimal(state) {
  if (state.error) {
    return { ...INITIAL_STATE, display: '0.' };
  }

  if (state.waitingForOperand) {
    return {
      ...state,
      display: '0.',
      waitingForOperand: false,
    };
  }

  if (state.display.includes('.')) {
    return state;
  }

  return {
    ...state,
    display: `${state.display}.`,
  };
}

/**
 * Resets the calculator to its initial state.
 */
export function clearCalculator() {
  return { ...INITIAL_STATE };
}

function errorState() {
  return {
    display: 'Error',
    previousValue: null,
    operator: null,
    waitingForOperand: true,
    error: true,
  };
}

/**
 * Commits any pending operation and prepares the calculator for the next operand.
 */
export function applyOperator(state, nextOperator) {
  if (!OPERATIONS[nextOperator] || state.error) {
    return state;
  }

  const currentValue = parseFloat(state.display);

  if (state.previousValue === null) {
    return {
      ...state,
      previousValue: currentValue,
      operator: nextOperator,
      waitingForOperand: true,
    };
  }

  if (state.waitingForOperand) {
    return {
      ...state,
      operator: nextOperator,
    };
  }

  const result = calculate(state.previousValue, currentValue, state.operator);
  if (result === null || !Number.isFinite(result)) {
    return errorState();
  }

  const formatted = formatResult(result);
  return {
    display: formatted,
    previousValue: parseFloat(formatted),
    operator: nextOperator,
    waitingForOperand: true,
    error: false,
  };
}

/**
 * Evaluates the pending operation when equals is triggered.
 */
export function evaluate(state) {
  if (state.error || state.operator === null || state.previousValue === null) {
    return state;
  }

  const currentValue = parseFloat(state.display);
  const result = calculate(state.previousValue, currentValue, state.operator);

  if (result === null || !Number.isFinite(result)) {
    return errorState();
  }

  return {
    display: formatResult(result),
    previousValue: null,
    operator: null,
    waitingForOperand: true,
    error: false,
  };
}
