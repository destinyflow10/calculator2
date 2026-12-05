import { useState } from 'react';
import {
  INITIAL_STATE,
  PRESET_TIP_PERCENTS,
  evaluateTipState,
  formatCurrency,
  stepPeople,
} from './tipCalculator.js';
import './App.css';

export default function App() {
  const [state, setState] = useState(INITIAL_STATE);

  const { errors, result } = evaluateTipState(state);
  const isInitial =
    state.bill === INITIAL_STATE.bill &&
    state.tipPercent === INITIAL_STATE.tipPercent &&
    state.people === INITIAL_STATE.people;

  const updateField = (field) => (event) => {
    const { value } = event.target;
    setState((prev) => ({ ...prev, [field]: value }));
  };

  const handleSelectPreset = (percent) => {
    setState((prev) => ({ ...prev, tipPercent: String(percent) }));
  };

  const handleStepPeople = (delta) => {
    setState((prev) => ({ ...prev, people: stepPeople(prev.people, delta) }));
  };

  const handleReset = () => {
    setState(INITIAL_STATE);
  };

  const currentPeopleNum = Number(state.people);
  const canDecrementPeople = Number.isInteger(currentPeopleNum) && currentPeopleNum > 1;

  return (
    <main className="app">
      <section className="calculator" aria-label="Tip Calculator">
        <header className="header">
          <h1 className="title">Tip Calculator</h1>
          <button
            type="button"
            className="reset-btn"
            onClick={handleReset}
            disabled={isInitial}
          >
            Reset
          </button>
        </header>

        <div className="field">
          <label className="label" htmlFor="bill-input">
            Bill
          </label>
          <div className={`input-wrap${errors.bill ? ' has-error' : ''}`}>
            <span className="affix" aria-hidden="true">
              $
            </span>
            <input
              id="bill-input"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              placeholder="0.00"
              value={state.bill}
              onChange={updateField('bill')}
              aria-invalid={Boolean(errors.bill)}
            />
          </div>
          {errors.bill && (
            <p className="error-text" role="alert">
              {errors.bill}
            </p>
          )}
        </div>

        <div className="field">
          <label className="label" htmlFor="tip-input">
            Tip %
          </label>
          <div className="tip-presets" role="group" aria-label="Tip percentage presets">
            {PRESET_TIP_PERCENTS.map((percent) => {
              const isSelected = state.tipPercent.trim() === String(percent);
              return (
                <button
                  key={percent}
                  type="button"
                  className={`preset-btn${isSelected ? ' is-active' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => handleSelectPreset(percent)}
                >
                  {percent}%
                </button>
              );
            })}
          </div>
          <div className={`input-wrap${errors.tipPercent ? ' has-error' : ''}`}>
            <input
              id="tip-input"
              type="number"
              min="0"
              step="0.5"
              inputMode="decimal"
              placeholder="Custom"
              value={state.tipPercent}
              onChange={updateField('tipPercent')}
              aria-invalid={Boolean(errors.tipPercent)}
            />
            <span className="affix" aria-hidden="true">
              %
            </span>
          </div>
          {errors.tipPercent && (
            <p className="error-text" role="alert">
              {errors.tipPercent}
            </p>
          )}
        </div>

        <div className="field">
          <label className="label" htmlFor="people-input">
            Split Between
          </label>
          <div className="stepper">
            <button
              type="button"
              className="stepper-btn"
              aria-label="Decrease people"
              disabled={!canDecrementPeople}
              onClick={() => handleStepPeople(-1)}
            >
              −
            </button>
            <div className={`input-wrap stepper-input${errors.people ? ' has-error' : ''}`}>
              <input
                id="people-input"
                type="number"
                min="1"
                step="1"
                inputMode="numeric"
                value={state.people}
                onChange={updateField('people')}
                aria-invalid={Boolean(errors.people)}
              />
              <span className="affix affix--text" aria-hidden="true">
                {currentPeopleNum === 1 ? 'person' : 'people'}
              </span>
            </div>
            <button
              type="button"
              className="stepper-btn"
              aria-label="Increase people"
              onClick={() => handleStepPeople(1)}
            >
              +
            </button>
          </div>
          {errors.people && (
            <p className="error-text" role="alert">
              {errors.people}
            </p>
          )}
        </div>

        <div className="summary" aria-live="polite">
          <div className="summary-row summary-row--primary">
            <div>
              <div className="summary-label">Tip / person</div>
            </div>
            <output className="summary-value" data-testid="tip-per-person">
              {formatCurrency(result.tipPerPerson)}
            </output>
          </div>

          <div className="summary-row summary-row--primary">
            <div>
              <div className="summary-label">Total / person</div>
            </div>
            <output className="summary-value summary-value--accent" data-testid="total-per-person">
              {formatCurrency(result.totalPerPerson)}
            </output>
          </div>

          <div className="summary-divider" />

          <div className="summary-row">
            <span className="summary-sublabel">Total tip</span>
            <output className="summary-subvalue" data-testid="total-tip">
              {formatCurrency(result.tipAmount)}
            </output>
          </div>

          <div className="summary-row">
            <span className="summary-sublabel">Total bill</span>
            <output className="summary-subvalue" data-testid="total-bill">
              {formatCurrency(result.totalAmount)}
            </output>
          </div>
        </div>
      </section>
    </main>
  );
}
