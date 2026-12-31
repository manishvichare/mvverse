// components/admin/FormField.tsx
import { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

interface FieldWrapperProps {
  label: string;
  htmlFor?: string;
  hint?: string;
}

function FieldWrapper({ label, htmlFor, hint, children }: FieldWrapperProps & { children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}

const inputClasses =
  "w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent";

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
  hint?: string;
}

export function TextField({ label, hint, id, ...rest }: TextFieldProps) {
  return (
    <FieldWrapper label={label} htmlFor={id} hint={hint}>
      <input id={id} className={inputClasses} {...rest} />
    </FieldWrapper>
  );
}

export interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  id: string;
  hint?: string;
}

export function TextAreaField({ label, hint, id, ...rest }: TextAreaFieldProps) {
  return (
    <FieldWrapper label={label} htmlFor={id} hint={hint}>
      <textarea id={id} className={`${inputClasses} min-h-[120px] resize-y`} {...rest} />
    </FieldWrapper>
  );
}
