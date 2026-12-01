'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { canWriteTransport } from '@school-erp/shared';
import { ApiError, apiFetch } from '@/lib/api';
import { getSession } from '@/lib/session';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { EmptyState, ErrorAlert, LoadingState, SuccessAlert } from '@/components/ui/alert';

type Assignment = { id: string; student: { firstName: string; lastName?: string | null } };
type Route = { id: string; name: string; capacity: number; assignments: Assignment[] };
type Student = { id: string; firstName: string; lastName?: string | null; admissionNo: string };

export default function TransportPage() {
  const [rows, setRows] = useState<Route[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [canWrite, setCanWrite] = useState(false);

  useEffect(() => {
    const session = getSession();
    setCanWrite(session ? canWriteTransport(session.role) : false);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [routesData, studentsData] = await Promise.all([
        apiFetch<Route[]>('/transport/routes'),
        apiFetch<Student[]>('/students').catch(() => []),
      ]);
      setRows(routesData);
      setStudents(studentsData);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load routes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function submit(event: FormEvent<HTMLFormElement>, path: string, json: Record<string, unknown>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError(null);
    setOk(null);
    try {
      await apiFetch(path, { method: 'POST', json });
      form.reset();
      setError(null);
      setOk('Saved successfully');
      try {
        await load();
      } catch {
        // keep success state
      }
    } catch (err) {
      setOk(null);
      setError(err instanceof ApiError ? err.message : 'Could not save');
    }
  }

  return (
    <div className="space-y-4">
      {error ? <ErrorAlert>{error}</ErrorAlert> : null}
      {ok ? <SuccessAlert>{ok}</SuccessAlert> : null}
      {canWrite ? (
        <>
          <Card>
            <CardHeader title="Create Transport Route" description="Add a new bus or van route and its total seat capacity." />
            <CardBody>
              <form
                className="grid gap-3 md:grid-cols-3 items-end"
                onSubmit={(event) => {
                  const data = new FormData(event.currentTarget);
                  void submit(event, '/transport/routes', {
                    name: String(data.get('name') || ''),
                    capacity: Number(data.get('capacity') || 0),
                  });
                }}
              >
                <Input name="name" label="Route Name *" placeholder="e.g. Route 4 - North Campus" required />
                <Input name="capacity" type="number" min={1} max={100} label="Seat Capacity *" placeholder="e.g. 40" required />
                <Button type="submit">Create Route</Button>
              </form>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Assign a Seat" description="Assign a student to an available route." />
            <CardBody>
              <form
                className="grid gap-3 md:grid-cols-3 items-end"
                onSubmit={(event) => {
                  const data = new FormData(event.currentTarget);
                  void submit(event, '/transport/assignments', {
                    routeId: String(data.get('routeId') || ''),
                    studentId: String(data.get('studentId') || ''),
                  });
                }}
              >
                <Select name="routeId" label="Select Route *" required defaultValue="">
                  <option value="">-- Choose Route --</option>
                  {rows.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({(r.assignments ?? []).length}/{r.capacity} seats)
                    </option>
                  ))}
                </Select>

                <Select name="studentId" label="Select Student *" required defaultValue="">
                  <option value="">-- Choose Student --</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.firstName} {s.lastName ?? ''} ({s.admissionNo})
                    </option>
                  ))}
                </Select>

                <Button type="submit" disabled={rows.length === 0 || students.length === 0}>
                  Assign Seat
                </Button>
              </form>
            </CardBody>
          </Card>
        </>
      ) : null}

      {loading ? <LoadingState /> : null}
      {!loading && rows.length === 0 ? <EmptyState label="No transport routes created yet." /> : null}
      {rows.map((route) => (
        <Card key={route.id}>
          <CardHeader title={`${route.name} · ${(route.assignments ?? []).length}/${route.capacity} seats occupied`} description={route.id} />
          <CardBody>
            {(route.assignments ?? []).length === 0 ? 'No seats assigned yet.' : null}
            <ul className="text-sm text-slate-700 list-disc pl-5 space-y-0.5">
              {(route.assignments ?? []).map((seat) => (
                <li key={seat.id}>
                  {seat.student?.firstName ?? 'Student'} {seat.student?.lastName ?? ''}
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      ))}
    </div>
  );
}
