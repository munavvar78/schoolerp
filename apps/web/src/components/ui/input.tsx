'use client';

import {
  forwardRef,
  useId,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import dynamic from 'next/dynamic';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { muiThemeSx } from './mui-theme';
import type { DatePickerProps } from './date-picker';
import type { CheckboxProps, SwitchProps, RadioProps } from './controls';

export { muiThemeSx };
export type { DatePickerProps, CheckboxProps, SwitchProps, RadioProps };

// Lazily loaded so pages without date inputs skip compiling/bundling @mui/x-date-pickers & dayjs.
const LazyDatePicker = dynamic<DatePickerProps>(
  () => import('./date-picker').then((m) => m.DatePicker),
  {
    ssr: false,
    loading: () => (
      <div className="h-[40px] w-full animate-pulse rounded-lg border border-slate-300 bg-slate-50" />
    ),
  },
);

const LazyCheckbox = dynamic<CheckboxProps>(
  () => import('./controls').then((m) => m.Checkbox),
  { ssr: false },
);

const LazySwitch = dynamic<SwitchProps>(
  () => import('./controls').then((m) => m.Switch),
  { ssr: false },
);

const LazyRadio = dynamic<RadioProps>(
  () => import('./controls').then((m) => m.Radio),
  { ssr: false },
);

const LazyRadioGroup = dynamic(
  () => import('./controls').then((m) => m.RadioGroup),
  { ssr: false },
);

export const DatePicker = LazyDatePicker;
export const Checkbox = LazyCheckbox;
export const Switch = LazySwitch;
export const Radio = LazyRadio;
export const RadioGroup = LazyRadioGroup;

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> & {
  label?: string;
  hint?: string;
  error?: string;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  size?: 'small' | 'medium';
};

/**
 * React Material-UI Input Control (MUI TextField)
 * When type="date", lazily renders the Material Date Picker.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      label,
      hint,
      error,
      id,
      type = 'text',
      placeholder,
      disabled,
      required,
      value,
      defaultValue,
      onChange,
      autoComplete,
      startIcon,
      endIcon,
      size = 'small',
      name,
      min,
      max,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? name ?? generatedId;
    const [showPassword, setShowPassword] = useState(false);

    if (type === 'date') {
      return (
        <LazyDatePicker
          id={id}
          name={name}
          label={label}
          hint={hint}
          error={error}
          value={typeof value === 'string' || typeof value === 'number' ? String(value) : undefined}
          defaultValue={
            typeof defaultValue === 'string' || typeof defaultValue === 'number'
              ? String(defaultValue)
              : undefined
          }
          onChange={onChange}
          required={required}
          disabled={disabled}
          className={className}
          size={size}
          min={typeof min === 'string' ? min : undefined}
          max={typeof max === 'string' ? max : undefined}
        />
      );
    }

    const isPassword = type === 'password';
    const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type;
    const isSpecialPicker = ['time', 'datetime-local', 'month', 'week', 'file'].includes(type);

    return (
      <TextField
        inputRef={ref}
        id={inputId}
        name={name}
        label={label}
        type={resolvedType}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        autoComplete={autoComplete}
        error={Boolean(error)}
        helperText={error || hint}
        variant="outlined"
        size={size}
        className={cn('w-full', className)}
        sx={muiThemeSx}
        slotProps={{
          inputLabel: isSpecialPicker ? { shrink: true } : undefined,
          input: {
            startAdornment: startIcon ? (
              <InputAdornment position="start" sx={{ color: '#94a3b8' }}>
                {startIcon}
              </InputAdornment>
            ) : undefined,
            endAdornment: isPassword ? (
              <InputAdornment position="end">
                <IconButton
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  edge="end"
                  size="small"
                  sx={{ color: '#94a3b8', '&:hover': { color: '#475569' } }}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </IconButton>
              </InputAdornment>
            ) : endIcon ? (
              <InputAdornment position="end" sx={{ color: '#94a3b8' }}>
                {endIcon}
              </InputAdornment>
            ) : undefined,
          },
          htmlInput: { min, max, ...props } as Record<string, unknown>,
        }}
      />
    );
  },
);
Input.displayName = 'Input';

export type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> & {
  label?: string;
  hint?: string;
  error?: string;
  size?: 'small' | 'medium';
};

/**
 * React Material-UI Select Control (MUI TextField native select)
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      className,
      label,
      hint,
      error,
      children,
      id,
      name,
      value,
      defaultValue,
      onChange,
      disabled,
      required,
      size = 'small',
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const selectId = id ?? name ?? generatedId;

    return (
      <TextField
        select
        inputRef={ref as unknown as React.Ref<HTMLInputElement>}
        id={selectId}
        name={name}
        label={label}
        value={value}
        defaultValue={defaultValue}
        onChange={
          onChange
            ? (e) => onChange(e as unknown as ChangeEvent<HTMLSelectElement>)
            : undefined
        }
        disabled={disabled}
        required={required}
        error={Boolean(error)}
        helperText={error || hint}
        variant="outlined"
        size={size}
        className={cn('w-full', className)}
        sx={muiThemeSx}
        slotProps={{
          select: {
            native: true,
          },
          inputLabel: {
            shrink: true,
          },
          htmlInput: props as Record<string, unknown>,
        }}
      >
        {children}
      </TextField>
    );
  },
);
Select.displayName = 'Select';

export type TextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'> & {
  label?: string;
  hint?: string;
  error?: string;
  rows?: number;
  size?: 'small' | 'medium';
};

/**
 * React Material-UI Textarea Control (MUI Multiline TextField)
 */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      label,
      hint,
      error,
      id,
      name,
      value,
      defaultValue,
      onChange,
      placeholder,
      disabled,
      required,
      rows = 3,
      size = 'small',
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const areaId = id ?? name ?? generatedId;

    return (
      <TextField
        multiline
        rows={rows}
        inputRef={ref}
        id={areaId}
        name={name}
        label={label}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        error={Boolean(error)}
        helperText={error || hint}
        variant="outlined"
        size={size}
        className={cn('w-full', className)}
        sx={muiThemeSx}
        slotProps={{
          htmlInput: props as Record<string, unknown>,
        }}
      />
    );
  },
);
Textarea.displayName = 'Textarea';

// Direct Material aliases for system-wide flexibility
export const MatInput = Input;
export const MatSelect = Select;
export const MatTextarea = Textarea;
export const MatDatePicker = DatePicker;
export const MatCheckbox = Checkbox;
export const MatSwitch = Switch;
export const MatRadio = Radio;
export const MatRadioGroup = RadioGroup;
export const MatFormField = Input;
