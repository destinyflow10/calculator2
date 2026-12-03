import { useEffect, useState } from 'react';
import {
  INITIAL_STATE,
  applyOperator,
  clearCalculator,
  evaluate,
  inputDecimal,
  inputDigit,
} from './calculator.js';
import './App.css';

const OPERATOR_LABELS = {
  '+': '+',
  '-': '−',
  '*': '×',
  '/': '÷',
};

const BUTTONS = [
  { label: 'C', type: 'clear', span: 3 },
  { label: '÷', value: '/', type: 'operator' },
  { label: '7', value: '7', type: 'digit' },
  { label: '8', value: '8', type: 'digit' },
  { label: '9', value: '9', type: 'digit' },
  { label: '×', value: '*', type: 'operator' },
  { label: '4', value: '4', type: 'digit' },
  { label: '5', value: '5', type: 'digit' },
  { label: '6', value: '6', type: 'digit' },
  { label: '−', value: '-', type: 'operator' },
  { label: '1', value: '1', type: 'digit' },
  { label: '2', value: '2', type: 'digit' },
  { label: '3', value: '3', type: 'digit' },
  { label: '+', value: '+', type: 'operator' },
  { label: '0', value: '0', type: 'digit', span: 2 },
  { label: '.', value: '.', type: 'decimal' },
  { label: '=', value: '=', type: 'equals' },
];

export default function App() {
  const [state, setState] = useState(INITIAL_STATE);

  const handleAction = (button) => {
    setState((prev) => {
      switch (button.type) {
        case 'digit':
          return inputDigit(prev, button.value);
        case 'decimal':
          return inputDecimal(prev);
        case 'operator':
          return applyOperator(prev, button.value);
        case 'equals':
          return evaluate(prev);
        case 'clear':
          return clearCalculator();
        default:
          return prev;
      }
    });
  };

  useEffect(() => {
    const onKeyDown = (event) => {
      const { key } = event;
      if (/^[0-9]$/.test(key)) {
        setState((prev) => inputDigit(prev, key));
      } else if (key === '.') {
        setState((prev) => inputDecimal(prev));
      } else if (key in OPERATOR_LABELS) {
        setState((prev) => applyOperator(prev, key));
      } else if (key === 'Enter' || key === '=') {
        event.preventDefault();
        setState((prev) => evaluate(prev));
      } else if (key === 'Escape' || key.toLowerCase() === 'c') {
        setState(clearCalculator());
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const expression =
    state.previousValue !== null && state.operator
      ? `${state.previousValue} ${OPERATOR_LABELS[state.operator]}`
      : '';

  return (
    <main className="app">
      <section className="calculator" aria-label="Calculator">
        <div className="display">
          <div className="expression" aria-live="polite">
            {expression}
          </div>
          <output className="value" data-testid="display">
            {state.display}
          </output>
        </div>

        <div className="keypad">
          {BUTTONS.map((button) => {
            const isActiveOperator =
              button.type === 'operator' &&
              state.operator === button.value &&
              state.waitingForOperand;

            return (
              <button
                key={button.label}
                type="button"
                className={`key key--${button.type}${
                  isActiveOperator ? ' is-active' : ''
                }`}
                style={button.span ? { gridColumn: `span ${button.span}` } : undefined}
                onClick={() => handleAction(button)}
              >
                {button.label}
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
