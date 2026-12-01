'use client';

import { forwardRef, useId, useState, type ChangeEvent } from 'react';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker as MuiXDatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs, { type Dayjs } from 'dayjs';
import { cn } from '@/lib/utils';
import { muiThemeSx } from './mui-theme';

export type DatePickerProps = {
  id?: string;
  name?: string;
  label?: string;
  hint?: string;
  error?: string;
  value?: string | Dayjs | null;
  defaultValue?: string | Dayjs | null;
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  onDateChange?: (date: Dayjs | null) => void;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  size?: 'small' | 'medium';
  min?: string;
  max?: string;
  minDate?: Dayjs;
  maxDate?: Dayjs;
};

export const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(
  (
    {
      id,
      name,
      label,
      hint,
      error,
      value,
      defaultValue,
      onChange,
      onDateChange,
      required,
      disabled,
      className,
      size = 'small',
      min,
      max,
      minDate,
      maxDate,
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? name ?? generatedId;

    const initialDate = defaultValue
      ? typeof defaultValue === 'string'
        ? dayjs(defaultValue)
        : defaultValue
      : null;

    const [selectedDate, setSelectedDate] = useState<Dayjs | null>(() => {
      if (value !== undefined) {
        return typeof value === 'string' ? (value ? dayjs(value) : null) : value;
      }
      return initialDate;
    });

    const currentDate =
      value !== undefined
        ? typeof value === 'string'
          ? value
            ? dayjs(value)
            : null
          : value
        : selectedDate;

    const formattedString = currentDate && currentDate.isValid() ? currentDate.format('YYYY-MM-DD') : '';

    const resolvedMinDate = minDate ?? (min ? dayjs(min) : undefined);
    const resolvedMaxDate = maxDate ?? (max ? dayjs(max) : undefined);

    const handleDateChange = (newDate: Dayjs | null) => {
      setSelectedDate(newDate);
      if (onDateChange) {
        onDateChange(newDate);
      }
      if (onChange) {
        const dateStr = newDate && newDate.isValid() ? newDate.format('YYYY-MM-DD') : '';
        const syntheticEvent = {
          target: {
            name: name ?? '',
            id: inputId,
            value: dateStr,
          },
          currentTarget: {
            name: name ?? '',
            id: inputId,
            value: dateStr,
          },
        } as unknown as ChangeEvent<HTMLInputElement>;
        onChange(syntheticEvent);
      }
    };

    return (
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <div className={cn('relative w-full', className)}>
          {name ? (
            <input
              type="hidden"
              name={name}
              value={formattedString}
              id={`${inputId}-hidden`}
            />
          ) : null}
          <MuiXDatePicker
            inputRef={ref}
            label={label}
            value={currentDate}
            onChange={handleDateChange}
            disabled={disabled}
            minDate={resolvedMinDate}
            maxDate={resolvedMaxDate}
            slotProps={{
              textField: {
                id: inputId,
                required,
                size,
                error: Boolean(error),
                helperText: error || hint,
                className: 'w-full',
                sx: muiThemeSx,
              },
            }}
          />
        </div>
      </LocalizationProvider>
    );
  },
);
DatePicker.displayName = 'DatePicker';

