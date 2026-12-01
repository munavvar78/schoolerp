export const muiThemeSx = {
  width: '100%',
  '& .MuiOutlinedInput-root': {
    fontFamily: 'var(--font-ibm-plex-sans), "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    borderRadius: '0.5rem',
    backgroundColor: '#ffffff',
    fontSize: '0.875rem',
    transition: 'all 0.15s ease-in-out',
    '& fieldset': {
      borderColor: '#cbd5e1',
    },
    '&:hover fieldset': {
      borderColor: '#94a3b8',
    },
    '&.Mui-focused fieldset': {
      borderColor: '#4f46e5',
      borderWidth: '2px',
    },
    '&.Mui-error fieldset': {
      borderColor: '#f43f5e',
    },
    '&.Mui-disabled': {
      backgroundColor: '#f8fafc',
    },
  },
  '& .MuiInputLabel-root': {
    fontFamily: 'var(--font-ibm-plex-sans), "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontSize: '0.875rem',
    color: '#64748b',
    '&.Mui-focused': {
      color: '#4f46e5',
      fontWeight: 600,
    },
    '&.Mui-error': {
      color: '#e11d48',
    },
  },
  '& .MuiFormHelperText-root': {
    fontFamily: 'var(--font-ibm-plex-sans), "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontSize: '0.75rem',
    marginLeft: '0.25rem',
    marginTop: '0.25rem',
    '&.Mui-error': {
      color: '#e11d48',
      fontWeight: 500,
    },
  },
  '& .MuiInputBase-input': {
    fontFamily: 'var(--font-ibm-plex-sans), "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    padding: '9.5px 14px',
    fontSize: '0.875rem',
    color: '#0f172a',
    '&::placeholder': {
      color: '#94a3b8',
      opacity: 1,
    },
  },
} as const;

