import {
  cloneElement,
  useId,
  type ReactElement,
  type InputHTMLAttributes,
} from 'react';

import { Label } from '@/components/ui/label';
import { cn } from 'cn';

type FormControlProps = Pick<
  InputHTMLAttributes<HTMLInputElement>,
  'id' | 'aria-invalid' | 'aria-describedby'
>;

type FormFieldProps = {
  label: string;
  error?: string;
  children: ReactElement<FormControlProps>;
  className?: string;
};

export function FormField({
  label,
  error,
  children,
  className,
}: FormFieldProps) {
  const generatedId = useId();
  const inputId = children.props.id ?? generatedId;
  const errorId = `${generatedId}-error`;

  const describedBy =
    [children.props['aria-describedby'], error ? errorId : undefined]
      .filter(Boolean)
      .join(' ') || undefined;

  const control = cloneElement(children, {
    id: inputId,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
  });

  return (
    <div className={cn('space-y-2', className)}>
      <Label htmlFor={inputId}>{label}</Label>
      {control}

      {error && (
        <p id={errorId} className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
