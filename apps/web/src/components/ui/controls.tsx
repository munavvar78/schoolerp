'use client';

import { forwardRef, type ReactNode } from 'react';
import MuiCheckbox, { type CheckboxProps as MuiCheckboxProps } from '@mui/material/Checkbox';
import MuiSwitch, { type SwitchProps as MuiSwitchProps } from '@mui/material/Switch';
import MuiRadio, { type RadioProps as MuiRadioProps } from '@mui/material/Radio';
import MuiRadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';

export type CheckboxProps = MuiCheckboxProps & {
  label?: ReactNode;
  hint?: string;
  error?: string;
};

export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(
  ({ label, hint, error, className, sx, ...props }, ref) => {
    const checkboxNode = (
      <MuiCheckbox
        ref={ref}
        sx={{
          color: '#cbd5e1',
          '&.Mui-checked': {
            color: '#4f46e5',
          },
          ...sx,
        }}
        {...props}
      />
    );

    if (!label) return checkboxNode;

    return (
      <FormControl error={Boolean(error)} className={className}>
        <FormControlLabel
          control={checkboxNode}
          label={<span className="text-sm font-medium text-slate-800">{label}</span>}
        />
        {error || hint ? <FormHelperText>{error || hint}</FormHelperText> : null}
      </FormControl>
    );
  },
);
Checkbox.displayName = 'Checkbox';

export type SwitchProps = MuiSwitchProps & {
  label?: ReactNode;
  hint?: string;
  error?: string;
};

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(
  ({ label, hint, error, className, sx, ...props }, ref) => {
    const switchNode = (
      <MuiSwitch
        ref={ref}
        sx={{
          '& .MuiSwitch-switchBase.Mui-checked': {
            color: '#4f46e5',
            '& + .MuiSwitch-track': {
              backgroundColor: '#6366f1',
            },
          },
          ...sx,
        }}
        {...props}
      />
    );

    if (!label) return switchNode;

    return (
      <FormControl error={Boolean(error)} className={className}>
        <FormControlLabel
          control={switchNode}
          label={<span className="text-sm font-medium text-slate-800">{label}</span>}
        />
        {error || hint ? <FormHelperText>{error || hint}</FormHelperText> : null}
      </FormControl>
    );
  },
);
Switch.displayName = 'Switch';

export type RadioProps = MuiRadioProps & {
  label?: ReactNode;
};

export const Radio = forwardRef<HTMLButtonElement, RadioProps>(({ label, sx, ...props }, ref) => {
  const radioNode = (
    <MuiRadio
      ref={ref}
      sx={{
        color: '#cbd5e1',
        '&.Mui-checked': {
          color: '#4f46e5',
        },
        ...sx,
      }}
      {...props}
    />
  );

  if (!label) return radioNode;

  return (
    <FormControlLabel
      control={radioNode}
      label={<span className="text-sm font-medium text-slate-800">{label}</span>}
    />
  );
});
Radio.displayName = 'Radio';

export const RadioGroup = MuiRadioGroup;

