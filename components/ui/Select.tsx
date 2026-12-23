/**
 * Multi-Select Component
 *
 * A dropdown component that allows selecting multiple options.
 */

'use client';

import * as React from 'react';
import styles from './Select.module.css';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps {
  options: SelectOption[];
  selectedValues: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  id?: string;
}

export const Select: React.FC<SelectProps> = ({
  options,
  selectedValues,
  onChange,
  placeholder = 'Select options...',
  id,
}) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  const handleOptionToggle = (value: string) => {
    if (selectedValues.includes(value)) {
      onChange(selectedValues.filter((v) => v !== value));
    } else {
      onChange([...selectedValues, value]);
    }
  };

  const handleClearAll = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange([]);
  };

  const displayText =
    selectedValues.length === 0
      ? placeholder
      : `${selectedValues.length} selected`;

  return (
    <div
      ref={containerRef}
      className={styles.container}
      id={id}
      data-testid="select-container"
    >
      {/* The clear button sits beside the trigger, not inside it: a button
          inside a button is invalid HTML and breaks hydration. */}
      <div className={styles.triggerRow}>
        <button
          type="button"
          className={styles.trigger}
          onClick={handleToggle}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          data-testid="select-trigger"
        >
          <span className={styles.triggerText}>{displayText}</span>
          <span className={styles.chevron}>{isOpen ? '▲' : '▼'}</span>
        </button>
        {selectedValues.length > 0 && (
          <button
            type="button"
            className={styles.clearButton}
            onClick={handleClearAll}
            aria-label="Clear selection"
            data-testid="select-clear"
          >
            ×
          </button>
        )}
      </div>

      {isOpen && (
        <ul
          className={styles.dropdown}
          role="listbox"
          aria-multiselectable="true"
          data-testid="select-dropdown"
        >
          {options.map((option) => (
            <li
              key={option.value}
              className={styles.option}
              role="option"
              aria-selected={selectedValues.includes(option.value)}
            >
              <label className={styles.optionLabel}>
                <input
                  type="checkbox"
                  checked={selectedValues.includes(option.value)}
                  onChange={() => handleOptionToggle(option.value)}
                  className={styles.checkbox}
                  data-testid={`select-option-${option.value}`}
                />
                {option.label}
              </label>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
