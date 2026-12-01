'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { ApiError, apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Input, Select, Textarea, Checkbox } from '@/components/ui/input';
import { EmptyState, ErrorAlert, LoadingState, SuccessAlert } from '@/components/ui/alert';

type Dispatch = { id: string; channel: string; recipient: string; status: string; body: string };

export default function MessagesPage() {
  const [rows, setRows] = useState<Dispatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setRows(await apiFetch<Dispatch[]>('/messages'));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load messages');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError(null);
    setOk(null);
    try {
      const row = await apiFetch<Dispatch>('/messages', {
        method: 'POST',
        json: {
          channel: String(data.get('channel') || 'SMS'),
          recipient: String(data.get('recipient') || '').trim(),
          body: String(data.get('body') || '').trim(),
          consent: data.get('consent') === 'on',
        },
      });
      setOk(`Message recorded with status: ${row.status}. Messages are transmitted when consent and credentials are both configured.`);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not queue message');
    }
  }

  return (
    <div className="space-y-4">
      {error ? <ErrorAlert>{error}</ErrorAlert> : null}
      {ok ? <SuccessAlert>{ok}</SuccessAlert> : null}

      <Card>
        <CardHeader
          title="Dispatch Notification / Alert"
          description="Send SMS or WhatsApp communications to parents or staff. Consent is required under compliance regulations."
        />
        <CardBody>
          <form className="grid gap-3" onSubmit={send}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Select name="channel" label="Delivery Channel *" defaultValue="SMS">
                <option value="SMS">SMS Gateway</option>
                <option value="WHATSAPP">WhatsApp Cloud API</option>
              </Select>
              <Input
                name="recipient"
                label="Recipient Phone Number *"
                placeholder="e.g. 919876543210"
                required
                hint="Include country code without '+'"
              />
            </div>
            <Textarea
              name="body"
              label="Message Body *"
              placeholder="e.g. Dear Parent, this is a reminder regarding tomorrow's school annual day."
              required
            />
            <div className="pt-1">
              <Checkbox
                name="consent"
                label="The recipient has consented to receive school communications"
                required
              />
            </div>
            <div className="pt-2">
              <Button type="submit">Queue Message</Button>
            </div>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Message Dispatch Log" description={`Total ${rows.length} outbound records`} />
        <CardBody>
          {loading ? <LoadingState /> : null}
          {!loading && rows.length === 0 ? <EmptyState label="No dispatched messages yet." /> : null}
          {rows.length > 0 ? (
            <div className="space-y-2.5">
              {rows.map((row) => (
                <div key={row.id} className="p-3 rounded-lg border border-slate-200 bg-white">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-slate-900">{row.recipient}</span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-800">
                      {row.channel} · {row.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 break-words">{row.body}</p>
                </div>
              ))}
            </div>
          ) : null}
        </CardBody>
      </Card>
    </div>
  );
}
