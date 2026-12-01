'use client';

import { useEffect } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error('App section error:', error);
  }, [error]);

  return (
    <div className="mx-auto my-12 max-w-lg rounded-xl border border-rose-200 bg-white p-6 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-100 text-rose-600">
          <AlertCircle className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold text-slate-900">Failed to load this section</h2>
          <p className="mt-1 text-sm text-slate-600">
            A temporary problem prevented this page from rendering properly.
          </p>
          {error.message ? (
            <p className="mt-2 rounded bg-rose-50 p-2 font-mono text-xs text-rose-800 break-words">
              {error.message}
            </p>
          ) : null}
          <div className="mt-4 flex gap-3">
            <Button variant="primary" size="sm" onClick={() => reset()}>
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              Reload View
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

