import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import './Select.scss';

interface SelectProps<T extends string> {
  label: string; // for screen readers
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

// A phone opens the list of a native <select> over half of the screen, and CSS cannot change that. This list is ours.
export default function Select<T extends string>({ label, value, options, onChange }: SelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();
  const chosen = Math.max(0, options.findIndex((o) => o.value === value));

  // Near the lower edge of the window the page moves just enough to show the whole list.
  useEffect(() => {
    if (open) list.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [open]);

  const toggle = () => {
    setActive(chosen);
    setOpen(!open);
  };

  const choose = (index: number) => {
    const option = options[index];
    setOpen(false);
    if (option && index !== chosen) onChange(option.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const last = options.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: Math.min(active + 1, last), ArrowUp: Math.max(active - 1, 0), Home: 0, End: last,
    };
    const next = moves[e.key];
    if (e.key === 'Enter' || e.key === ' ') {
      if (open) choose(active);
      else toggle();
    } else if (open && next !== undefined) {
      setActive(next);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      toggle();
    } else {
      if (e.key === 'Escape' || e.key === 'Tab') setOpen(false);
      return;
    }
    e.preventDefault();
  };

  return (
    <div className="select">
      <button
        type="button"
        className="select__button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={(e) => {
          e.currentTarget.focus({ preventScroll: true }); // Safari does not do it, and the keys would not work
          toggle();
        }}
        onKeyDown={handleKeyDown}
        onKeyUp={(e) => { if (e.key === ' ') e.preventDefault(); }} // Firefox would press the button once more
      >
        <span className="select__value">{options[chosen]?.label}</span>
        <ChevronDown size={16} className="select__arrow" />
      </button>

      {open && (
        <>
          {/* The first tap outside only closes the list and does not open the product under the finger. */}
          <div className="select__backdrop" onClick={() => setOpen(false)} />
          <ul className="select__list" id={id} role="listbox" aria-label={label} ref={list}>
            {options.map((option, i) => (
              <li
                key={option.value}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === chosen}
                className={`select__option${i === active ? ' select__option--active' : ''}`}
                onClick={() => choose(i)}
                onMouseMove={() => setActive(i)}
              >
                {option.label}
                {i === chosen && <Check size={16} />}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
