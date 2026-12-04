'use client';
export default function Stepper({ value, onChange, min = 0, className = '' }) {
  return (
    <div className={`stepper${value > min ? ' active' : ''} ${className}`.trim()}>
      <button type="button" className="minus" aria-label="Remove one" onClick={() => onChange(Math.max(min, value - 1))}>−</button>
      <span className="qty">{value}</span>
      <button type="button" className="plus" aria-label="Add one" onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}
