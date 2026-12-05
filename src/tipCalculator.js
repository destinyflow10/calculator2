export const PRESET_TIP_PERCENTS = [10, 15, 18, 20, 25];

export const INITIAL_STATE = {
  bill: '',
  tipPercent: '15',
  people: '1',
};

const USD_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

/**
 * Rounds a finite numeric value to 2 decimal places (cents), avoiding IEEE-754 drift.
 */
export function roundCents(value) {
  if (!Number.isFinite(value)) {
    return 0;
  }
  const rounded = Math.round(Number((value * 100).toPrecision(12))) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
}

/**
 * Formats a finite dollar amount as USD currency.
 */
export function formatCurrency(value) {
  if (!Number.isFinite(value)) {
    return USD_FORMATTER.format(0);
  }
  return USD_FORMATTER.format(roundCents(value));
}

/**
 * Computes total tip, total bill, and per-person split amounts.
 * Returns null if any input is invalid.
 */
export function calculateTip({ bill, tipPercent, people }) {
  if (
    !Number.isFinite(bill) ||
    bill < 0 ||
    !Number.isFinite(tipPercent) ||
    tipPercent < 0 ||
    !Number.isInteger(people) ||
    people < 1
  ) {
    return null;
  }

  const normalizedBill = roundCents(bill);
  const tipAmount = roundCents(normalizedBill * (tipPercent / 100));
  const totalAmount = roundCents(normalizedBill + tipAmount);
  const tipPerPerson = roundCents(tipAmount / people);
  const totalPerPerson = roundCents(totalAmount / people);

  return {
    tipAmount,
    totalAmount,
    tipPerPerson,
    totalPerPerson,
  };
}

function parseOptionalNonNegative(rawValue) {
  const trimmed = String(rawValue ?? '').trim();
  if (trimmed === '') {
    return 0;
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return null;
  }
  return parsed;
}

function parsePeopleCount(rawValue) {
  const trimmed = String(rawValue ?? '').trim();
  if (trimmed === '') {
    return null;
  }
  const parsed = Number(trimmed);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return null;
  }
  return parsed;
}

/**
 * Parses UI string state and returns either computed totals or field validation errors.
 */
export function evaluateTipState(state) {
  const bill = parseOptionalNonNegative(state.bill);
  const tipPercent = parseOptionalNonNegative(state.tipPercent);
  const people = parsePeopleCount(state.people);

  const errors = {};
  if (bill === null) {
    errors.bill = 'Enter a bill amount of 0 or more.';
  }
  if (tipPercent === null) {
    errors.tipPercent = 'Enter a tip percentage of 0 or more.';
  }
  if (people === null) {
    errors.people = 'Split must be at least 1 whole person.';
  }

  if (Object.keys(errors).length > 0) {
    return {
      valid: false,
      errors,
      result: {
        tipAmount: 0,
        totalAmount: 0,
        tipPerPerson: 0,
        totalPerPerson: 0,
      },
    };
  }

  return {
    valid: true,
    errors: {},
    result: calculateTip({ bill, tipPercent, people }),
  };
}

/**
 * Adjusts the people count by delta while keeping it at least 1.
 */
export function stepPeople(rawPeople, delta) {
  const current = parsePeopleCount(rawPeople) ?? 1;
  return String(Math.max(1, current + delta));
}
