'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { ApiError, apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { EmptyState, ErrorAlert, LoadingState, SuccessAlert } from '@/components/ui/alert';

type Room = { id: string; name: string; beds: number; allocations: Array<{ id: string }> };
type Student = { id: string; firstName: string; lastName?: string | null; admissionNo: string };

export default function HostelPage() {
  const [rows, setRows] = useState<Room[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [roomsData, studentsData] = await Promise.all([
        apiFetch<Room[]>('/hostel/rooms'),
        apiFetch<Student[]>('/students').catch(() => []),
      ]);
      setRows(roomsData);
      setStudents(studentsData);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load hostel rooms');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function post(event: FormEvent<HTMLFormElement>, path: string, json: Record<string, unknown>) {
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

      <Card>
        <CardHeader title="Create Hostel Room" description="Register a new room and its maximum bed capacity." />
        <CardBody>
          <form
            className="grid gap-3 md:grid-cols-3 items-end"
            onSubmit={(event) => {
              const data = new FormData(event.currentTarget);
              void post(event, '/hostel/rooms', {
                name: String(data.get('name') || ''),
                beds: Number(data.get('beds') || 0),
              });
            }}
          >
            <Input name="name" label="Room Name / Number *" placeholder="e.g. Room 101" required />
            <Input name="beds" type="number" min={1} max={50} label="Bed Capacity *" placeholder="e.g. 4" required />
            <Button type="submit">Create Room</Button>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Allocate a Bed" description="Assign an enrolled student to an available hostel room." />
        <CardBody>
          <form
            className="grid gap-3 md:grid-cols-3 items-end"
            onSubmit={(event) => {
              const data = new FormData(event.currentTarget);
              void post(event, '/hostel/allocations', {
                roomId: String(data.get('roomId') || ''),
                studentId: String(data.get('studentId') || ''),
              });
            }}
          >
            <Select name="roomId" label="Select Room *" required defaultValue="">
              <option value="">-- Choose Room --</option>
              {rows.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({(r.allocations ?? []).length}/{r.beds} beds occupied)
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
              Allocate Bed
            </Button>
          </form>
        </CardBody>
      </Card>

      {loading ? <LoadingState /> : null}
      {!loading && rows.length === 0 ? <EmptyState label="No hostel rooms created yet." /> : null}
      {rows.map((room) => (
        <Card key={room.id}>
          <CardHeader
            title={`${room.name} · ${(room.allocations ?? []).length}/${room.beds} Beds Occupied`}
            description={`Room ID: ${room.id}`}
          />
        </Card>
      ))}
    </div>
  );
}
