import { ChangeEvent } from 'react';

type TextFieldProps = {
  label: string;
  name: string;
  value: string;
  type?: 'text' | 'password' | 'number' | 'date';
  disabled?: boolean;
  maxLength?: number;
  autoComplete?: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
};

const TextField = ({
  label,
  name,
  value,
  type = 'text',
  disabled,
  maxLength,
  autoComplete,
  onChange,
}: TextFieldProps) => {
  return (
    <div className={`flex flex-col gap-1 ${disabled ? 'opacity-60' : ''}`}>
      <label
        className="flex items-center gap-2 font-display text-sm uppercase tracking-widest text-ink-muted"
        htmlFor={name}
      >
        {label}
        {disabled && (
          <span className="bg-white/10 px-1.5 text-[10px] font-bold tracking-widest">Locked</span>
        )}
      </label>
      <input
        className="border border-surface-2 bg-bg px-3 py-2 text-ink [color-scheme:dark] placeholder:text-ink-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
        id={name}
        name={name}
        value={value}
        type={type}
        disabled={disabled}
        maxLength={maxLength}
        autoComplete={autoComplete}
        onChange={onChange}
      />
    </div>
  );
};

export default TextField;
