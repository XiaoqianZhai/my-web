import type { ChangeEvent } from "react";
import { inputClasses } from "./FormField";

export type SelectOption = { value: string; label: string };

type SelectFieldProps = {
  id: string;
  label: string;
  name: string;
  options: SelectOption[];
  value: string;
  placeholder?: string;
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  error?: string;
};

export default function SelectField({
  id,
  label,
  name,
  options,
  value,
  placeholder,
  onChange,
  error,
}: SelectFieldProps) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <select
        id={id}
        name={name}
        className={inputClasses}
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={onChange}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={`${id}-error`} className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
