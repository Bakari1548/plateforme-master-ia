import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  Ref,
  TextareaHTMLAttributes,
} from 'react';
import { useId } from 'react';

/** Composants d'interface de base, repris des maquettes (cibles tactiles d'au moins 44 px). */

/** `compact` : le nom disparaît sur petit écran, pour laisser de la place aux actions de l'en-tête. */
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className="flex size-8 items-center justify-center rounded-lg bg-ink font-display text-[13px] font-bold text-paper"
      >
        M·IA
      </span>
      <span className={`font-display text-base font-semibold ${compact ? 'hidden sm:inline' : ''}`}>
        Master IA
      </span>
    </span>
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger';
  loading?: boolean;
};

export function Button({
  variant = 'primary',
  loading = false,
  disabled,
  children,
  className = '',
  ...props
}: ButtonProps) {
  const styles = {
    primary: 'bg-accent text-white hover:bg-accent-hover disabled:bg-accent/50',
    secondary: 'border-[1.5px] border-[#c9cad6] bg-surface text-ink hover:bg-paper',
    danger: 'bg-danger text-white hover:bg-danger/90 disabled:bg-danger/50',
  }[variant];
  return (
    <button
      {...props}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex min-h-12 items-center justify-center rounded-xl px-5 text-[15px] font-semibold transition-colors disabled:cursor-not-allowed ${styles} ${className}`}
    >
      {loading ? 'Patientez…' : children}
    </button>
  );
}

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hint?: string;
  ref?: Ref<HTMLInputElement>;
};

export function TextField({
  label,
  error,
  hint,
  id,
  className = '',
  ref,
  ...props
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-semibold">
        {label}
      </label>
      <input
        {...props}
        ref={ref}
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`h-12 rounded-xl border-[1.5px] bg-surface px-3.5 text-[15px] ${error ? 'border-danger' : 'border-[#c9cad6] focus:border-accent'} ${className}`}
      />
      {error ? (
        <p id={`${inputId}-error`} className="text-sm text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
  hint?: string;
  ref?: Ref<HTMLTextAreaElement>;
};

export function TextArea({ label, error, hint, id, className = '', ref, ...props }: TextAreaProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-semibold">
        {label}
      </label>
      <textarea
        {...props}
        ref={ref}
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`rounded-xl border-[1.5px] bg-surface p-3.5 font-mono text-sm leading-relaxed ${error ? 'border-danger' : 'border-[#c9cad6] focus:border-accent'} ${className}`}
      />
      {error ? (
        <p id={`${inputId}-error`} className="text-sm text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function Alert({
  tone,
  children,
}: {
  tone: 'success' | 'error' | 'info';
  children: ReactNode;
}) {
  const styles = {
    success: 'bg-success-soft text-success',
    error: 'bg-danger-soft text-danger',
    info: 'bg-accent-soft text-accent-hover',
  }[tone];
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-xl px-4 py-3 text-sm ${styles}`}
    >
      {children}
    </div>
  );
}
