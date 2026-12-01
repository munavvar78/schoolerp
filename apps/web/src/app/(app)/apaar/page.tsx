'use client';

import { FormEvent, useEffect, useState } from 'react';
import { ApiError, apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { ErrorAlert, SuccessAlert } from '@/components/ui/alert';

type Student = { id: string; firstName: string; lastName?: string | null; admissionNo: string };

export default function ApaarPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Student[]>('/students')
      .then(setStudents)
      .catch(() => []);
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError(null);
    setOk(null);
    const apaarId = String(data.get('apaarId') || '').trim();
    const status = String(data.get('status') || 'MISSING');

    if (status === 'ISSUED' && (!apaarId || apaarId.length !== 12 || !/^\d{12}$/.test(apaarId))) {
      setError('A valid 12-digit numeric APAAR ID is required when status is Issued.');
      return;
    }

    try {
      await apiFetch('/students/apaar', {
        method: 'POST',
        json: {
          studentId: String(data.get('studentId') || ''),
          status,
          apaarId: apaarId || undefined,
        },
      });
      setOk('APAAR status saved successfully. Aadhaar numbers are never stored.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save APAAR');
    }
  }

  return (
    <Card>
      <CardHeader
        title="Student APAAR Registration"
        description="Record the 12-digit Automated Permanent Academic Account Registry (APAAR) ID for students. Compliance note: Aadhaar numbers are never collected or stored."
      />
      <CardBody>
        {error ? <ErrorAlert>{error}</ErrorAlert> : null}
        {ok ? <SuccessAlert>{ok}</SuccessAlert> : null}
        <form className="grid gap-4 md:grid-cols-2 items-end" onSubmit={save}>
          {students.length > 0 ? (
            <Select name="studentId" label="Select Student *" required defaultValue="">
              <option value="">-- Choose Student --</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.admissionNo} — {s.firstName} {s.lastName ?? ''}
                </option>
              ))}
            </Select>
          ) : (
            <Input name="studentId" label="Student ID *" placeholder="Enter Student ID" required />
          )}

          <Select name="status" label="APAAR Status *" defaultValue="MISSING">
            <option value="MISSING">Missing / Pending</option>
            <option value="ISSUED">Issued (Requires 12-digit ID)</option>
            <option value="REFUSED">Refused / Parent Opt-out</option>
            <option value="NOGEN">Not Generated Yet</option>
          </Select>

          <Input
            name="apaarId"
            label="12-digit APAAR ID"
            placeholder="e.g. 123456789012"
            maxLength={12}
            inputMode="numeric"
            hint="Enter only when status is Issued"
          />

          <div className="flex items-end">
            <Button type="submit">Save APAAR Record</Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
