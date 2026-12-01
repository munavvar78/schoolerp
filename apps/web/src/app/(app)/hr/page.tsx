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
  leaveBalance: number;
  basicPaise: number;
  hraPaise: number;
  user: { id: string; name: string; email: string };
};

type Candidate = {
  id: string;
  name: string;
  email: string;
  role: string;
  hasProfile: boolean;
  employeeCode?: string;
};

type Leave = {
  id: string;
  days: number;
  startDate: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  staff: { employeeCode: string; user: { name: string } };
};

function formatRupees(paise: number) {
  return `₹${(paise / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function HrPage() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [leave, setLeave] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(true);
  const [submittingStaff, setSubmittingStaff] = useState(false);
  const [submittingLeave, setSubmittingLeave] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [people, requests, userList] = await Promise.all([
        apiFetch<Staff[]>('/hr/staff'),
        apiFetch<Leave[]>('/hr/leave'),
        apiFetch<Candidate[]>('/hr/candidates').catch(() => []),
      ]);
      setStaff(people);
      setLeave(requests);
      setCandidates(userList);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load HR data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleAddStaff(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError(null);
    setOk(null);

    const data = new FormData(form);
    const userId = String(data.get('userId') || '').trim();
    const employeeCode = String(data.get('employeeCode') || '').trim();
    const basicRupees = parseFloat(String(data.get('basicRupees') || '0'));
    const hraRupees = parseFloat(String(data.get('hraRupees') || '0'));

    if (!userId) {
      setError('Please select a staff member');
      return;
    }
    if (!employeeCode || employeeCode.length < 2) {
      setError('Employee code must be at least 2 characters (e.g. EMP-101)');
      return;
    }
    if (isNaN(basicRupees) || basicRupees < 0) {
      setError('Basic pay must be a valid positive number');
      return;
    }

    setSubmittingStaff(true);
    try {
      await apiFetch('/hr/staff', {
        method: 'POST',
        json: {
          userId,
          employeeCode,
          basicPaise: Math.round(basicRupees * 100),
          hraPaise: Math.round(hraRupees * 100),
        },
      });
      form.reset();
      setError(null);
      setOk(`Staff profile created for ${employeeCode}`);
      try {
        await load();
      } catch {
        // keep success message even if background refresh had an issue
      }
    } catch (err) {
      setOk(null);
      setError(err instanceof ApiError ? err.message : 'Failed to create staff profile');
    } finally {
      setSubmittingStaff(false);
    }
  }

  async function handleRequestLeave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError(null);
    setOk(null);

    const data = new FormData(form);
    const staffId = String(data.get('staffId') || '').trim();
    const days = parseInt(String(data.get('days') || '0'), 10);
    const startDate = String(data.get('startDate') || '').trim();

    if (!staffId) {
      setError('Please select a staff member for the leave request');
      return;
    }
    if (isNaN(days) || days < 1) {
      setError('Leave days must be at least 1 day');
      return;
    }
    if (!startDate) {
      setError('Please select a start date');
      return;
    }

    setSubmittingLeave(true);
    try {
      await apiFetch('/hr/leave', {
        method: 'POST',
        json: {
          staffId,
          days,
          startDate,
        },
      });
      form.reset();
      setError(null);
      setOk('Leave request submitted successfully');
      try {
        await load();
      } catch {
        // keep success message even if background refresh had an issue
      }
    } catch (err) {
      setOk(null);
      setError(err instanceof ApiError ? err.message : 'Failed to submit leave request');
    } finally {
      setSubmittingLeave(false);
    }
  }

  async function decide(id: string, approve: boolean) {
    setError(null);
    setOk(null);
    try {
      await apiFetch(`/hr/leave/${id}/${approve ? 'approve' : 'reject'}`, { method: 'POST' });
      setError(null);
      setOk(approve ? 'Leave request approved' : 'Leave request rejected');
      try {
        await load();
      } catch {
        // keep success message even if background refresh had an issue
      }
    } catch (err) {
      setOk(null);
      setError(err instanceof ApiError ? err.message : 'Could not update leave request');
    }
  }

  // Filter candidates who do not yet have a staff profile
  const unassignedCandidates = candidates.filter((c) => !c.hasProfile);

  return (
    <div className="space-y-6">
      {error ? <ErrorAlert>{error}</ErrorAlert> : null}
      {ok ? <SuccessAlert>{ok}</SuccessAlert> : null}

      {/* Staff Profile Creation Form */}
      <Card>
        <CardHeader
          title="Create Staff Profile"
          description="Assign salary details and employee code to a campus member (teacher, accountant, or admin)."
        />
        <CardBody>
          <form className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 items-end" onSubmit={handleAddStaff}>
            <div className="sm:col-span-2">
              <Select name="userId" label="Select Staff Member *" required defaultValue="">
                <option value="">-- Choose User --</option>
                {unassignedCandidates.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.email}) · {c.role}
                  </option>
                ))}
                {candidates.length > 0 && unassignedCandidates.length === 0 ? (
                  <option disabled value="">
                    (All campus members already have profiles)
                  </option>
                ) : null}
                {/* Fallback option if candidate list is empty */}
                {candidates.length === 0
                  ? staff.map((s) => (
                    <option key={s.user.id} value={s.user.id}>
                      {s.user.name} ({s.user.email})
                    </option>
                  ))
                  : null}
              </Select>
            </div>

            <Input
              name="employeeCode"
              label="Employee Code *"
              placeholder="e.g. EMP-101"
              required
              hint="Min 2 letters/numbers"
            />

            <Input
              name="basicRupees"
              type="number"
              min={0}
              step="0.01"
              label="Basic Salary (₹) *"
              placeholder="e.g. 35000"
              required
            />

            <Input
              name="hraRupees"
              type="number"
              min={0}
              step="0.01"
              label="HRA (₹)"
              placeholder="e.g. 5000"
            />

            <div className="sm:col-span-2 lg:col-span-5 flex justify-end pt-2">
              <Button type="submit" variant="primary" disabled={submittingStaff}>
                {submittingStaff ? 'Saving...' : 'Save Staff Profile'}
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      {/* Leave Request Form */}
      <Card>
        <CardHeader
          title="Submit Leave Request"
          description="Request leave on behalf of a staff member. Leaves are deducted from their annual balance."
        />
        <CardBody>
          <form className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 items-end" onSubmit={handleRequestLeave}>
            <div className="sm:col-span-2">
              <Select name="staffId" label="Staff Member *" required defaultValue="">
                <option value="">-- Choose Staff Profile --</option>
                {staff.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.user.name} ({p.employeeCode}) — {p.leaveBalance} days left
                  </option>
                ))}
              </Select>
            </div>

            <Input
              name="days"
              type="number"
              min={1}
              max={30}
              label="Days *"
              placeholder="e.g. 2"
              required
            />

            <Input
              name="startDate"
              type="date"
              label="Start Date *"
              required
            />

            <div className="sm:col-span-2 lg:col-span-4 flex justify-end pt-2">
              <Button type="submit" variant="primary" disabled={submittingLeave || staff.length === 0}>
                {submittingLeave ? 'Submitting...' : 'Submit Leave Request'}
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      {/* Staff Profiles List */}
      <Card>
        <CardHeader
          title="Staff Directory"
          description={`Showing ${staff.length} staff profile${staff.length === 1 ? '' : 's'} registered on this campus`}
        />
        <CardBody>
          {loading ? (
            <LoadingState />
          ) : staff.length === 0 ? (
            <EmptyState label="No staff profiles created yet. Use the form above to add staff profiles." />
          ) : (
            <Table className="dense-table">
              <THead>
                <TR>
                  <TH>Employee Code</TH>
                  <TH>Name</TH>
                  <TH>Email</TH>
                  <TH>Basic Pay</TH>
                  <TH>HRA</TH>
                  <TH>Leave Balance</TH>
                </TR>
              </THead>
              <TBody>
                {staff.map((person) => (
                  <TR key={person.id}>
                    <TD className="font-semibold">{person.employeeCode}</TD>
                    <TD>{person.user?.name ?? '—'}</TD>
                    <TD className="text-slate-600">{person.user?.email ?? '—'}</TD>
                    <TD>{person.basicPaise ? formatRupees(person.basicPaise) : '—'}</TD>
                    <TD>{person.hraPaise ? formatRupees(person.hraPaise) : '—'}</TD>
                    <TD>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-100 text-emerald-800">
                        {person.leaveBalance} days
                      </span>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </CardBody>
      </Card>

      {/* Leave Requests List */}
      <Card>
        <CardHeader
          title="Leave Requests"
          description={`Showing ${leave.length} leave application${leave.length === 1 ? '' : 's'}`}
        />
        <CardBody>
          {loading ? (
            <LoadingState />
          ) : leave.length === 0 ? (
            <EmptyState label="No leave requests filed yet." />
          ) : (
            <div className="space-y-3">
              {leave.map((row) => (
                <div
                  key={row.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-lg border border-slate-200 bg-white gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">{row.staff?.user?.name ?? 'Staff'}</span>
                      <span className="text-xs text-slate-500">({row.staff?.employeeCode ?? '—'})</span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${row.status === 'APPROVED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : row.status === 'REJECTED'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                      >
                        {row.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      Duration: <strong>{row.days} day{row.days === 1 ? '' : 's'}</strong> starting{' '}
                      {new Date(row.startDate).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  {row.status === 'PENDING' ? (
                    <div className="flex items-center gap-2">
                      <Button type="button" variant="primary" size="sm" onClick={() => void decide(row.id, true)}>
                        Approve
                      </Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => void decide(row.id, false)}>
                        Reject
                      </Button>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
