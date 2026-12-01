'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { ApiError, apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table';
import { EmptyState, ErrorAlert, LoadingState, SuccessAlert } from '@/components/ui/alert';

type Staff = {
  id: string;
  employeeCode: string;
  basicPaise: number;
  hraPaise: number;
  user: { name: string; email: string };
};

type Slip = {
  id: string;
  periodLabel: string;
  basicPaise: number;
  hraPaise: number;
  grossPaise: number;
  pfPaise: number;
  netPaise: number;
  createdAt: string;
  staff: {
    employeeCode: string;
    user: { name: string };
  };
};

function formatRupees(paise: number) {
  return `₹${(paise / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function getDefaultMonth() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export default function PayrollPage() {
  const [rows, setRows] = useState<Slip[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [computing, setComputing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [slipsData, staffData] = await Promise.all([
        apiFetch<Slip[]>('/payroll/slips'),
        apiFetch<Staff[]>('/hr/staff').catch(() => []),
      ]);
      setRows(slipsData);
      setStaff(staffData);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load payroll data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleCompute(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const staffId = String(data.get('staffId') || '').trim();
    const periodLabel = String(data.get('periodLabel') || '').trim();

    setError(null);
    setOk(null);

    if (!staffId) {
      setError('Please select a staff member');
      return;
    }
    if (!periodLabel || !/^\d{4}-(0[1-9]|1[0-2])$/.test(periodLabel)) {
      setError('Please select a valid month in YYYY-MM format (e.g. 2026-11)');
      return;
    }

    setComputing(true);
    try {
      await apiFetch('/payroll/slips', {
        method: 'POST',
        json: { staffId, periodLabel },
      });
      setError(null);
      setOk(`Salary slip computed for period ${periodLabel}. Record saved.`);
      try {
        await load();
      } catch {
        // keep success state
      }
    } catch (err) {
      setOk(null);
      setError(err instanceof ApiError ? err.message : 'Could not compute payroll slip');
    } finally {
      setComputing(false);
    }
  }

  return (
    <div className="space-y-6">
      {error ? <ErrorAlert>{error}</ErrorAlert> : null}
      {ok ? <SuccessAlert>{ok}</SuccessAlert> : null}

      {/* Compute Slip Form */}
      <Card>
        <CardHeader
          title="Compute Salary Slip"
          description="Calculates gross, statutory PF (12% of basic capped at ₹15,000), and net salary for a staff member for a specific month."
        />
        <CardBody>
          <form className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 items-end" onSubmit={handleCompute}>
            <div>
              <Select name="staffId" label="Select Staff Member *" required defaultValue="">
                <option value="">-- Choose Staff Member --</option>
                {staff.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.user.name} ({person.employeeCode}) — Basic: {formatRupees(person.basicPaise)}
                  </option>
                ))}
              </Select>
              {staff.length === 0 && !loading ? (
                <p className="mt-1 text-xs text-amber-600">
                  No staff profiles found. Please create staff profiles in the HR module first.
                </p>
              ) : null}
            </div>

            <Input
              name="periodLabel"
              type="month"
              label="Payroll Month *"
              defaultValue={getDefaultMonth()}
              required
              hint="Format: YYYY-MM"
            />

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="primary" disabled={computing || staff.length === 0}>
                {computing ? 'Calculating...' : 'Compute Salary Slip'}
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      {/* Salary Slips Table */}
      <Card>
        <CardHeader
          title="Computed Salary Slips"
          description={`Showing ${rows.length} salary slip${rows.length === 1 ? '' : 's'}`}
        />
        <CardBody>
          {loading ? (
            <LoadingState />
          ) : rows.length === 0 ? (
            <EmptyState label="No salary slips generated yet. Use the form above to generate monthly slips." />
          ) : (
            <Table className="dense-table">
              <THead>
                <TR>
                  <TH>Period</TH>
                  <TH>Staff Name</TH>
                  <TH>Emp Code</TH>
                  <TH>Basic Pay</TH>
                  <TH>HRA</TH>
                  <TH>PF (12%)</TH>
                  <TH>Gross</TH>
                  <TH>Net Pay</TH>
                </TR>
              </THead>
              <TBody>
                {rows.map((slip) => (
                  <TR key={slip.id}>
                    <TD className="font-semibold text-indigo-700">{slip.periodLabel}</TD>
                    <TD className="font-medium">{slip.staff?.user?.name ?? '—'}</TD>
                    <TD className="text-slate-600">{slip.staff?.employeeCode ?? '—'}</TD>
                    <TD>{formatRupees(slip.basicPaise)}</TD>
                    <TD>{formatRupees(slip.hraPaise)}</TD>
                    <TD className="text-rose-600">-{formatRupees(slip.pfPaise)}</TD>
                    <TD>{formatRupees(slip.grossPaise)}</TD>
                    <TD className="font-bold text-emerald-700">{formatRupees(slip.netPaise)}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
