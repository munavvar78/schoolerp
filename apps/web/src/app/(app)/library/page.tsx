'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { ApiError, apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table';
import { EmptyState, ErrorAlert, LoadingState, SuccessAlert } from '@/components/ui/alert';

type Copy = { id: string; barcode: string; loans: Array<{ id: string }> };
type Book = { id: string; title: string; author?: string | null; copies: Copy[] };
type Student = { id: string; firstName: string; lastName?: string | null; admissionNo: string };

export default function LibraryPage() {
  const [rows, setRows] = useState<Book[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [booksData, studentsData] = await Promise.all([
        apiFetch<Book[]>('/library/books'),
        apiFetch<Student[]>('/students').catch(() => []),
      ]);
      setRows(booksData);
      setStudents(studentsData);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load the library');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function addBook(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setError(null);
    setOk(null);
    try {
      await apiFetch('/library/books', {
        method: 'POST',
        json: {
          title: String(data.get('title') || ''),
          author: String(data.get('author') || '') || undefined,
          barcode: String(data.get('barcode') || ''),
        },
      });
      form.reset();
      setError(null);
      setOk('Book added successfully');
      try {
        await load();
      } catch {
        // keep success state
      }
    } catch (err) {
      setOk(null);
      setError(err instanceof ApiError ? err.message : 'Could not add the book');
    }
  }

  async function loan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setError(null);
    setOk(null);
    try {
      await apiFetch('/library/loans', {
        method: 'POST',
        json: {
          copyId: String(data.get('copyId') || ''),
          studentId: String(data.get('studentId') || ''),
          dueOn: String(data.get('dueOn') || ''),
        },
      });
      form.reset();
      setError(null);
      setOk('Loan recorded successfully');
      try {
        await load();
      } catch {
        // keep success state
      }
    } catch (err) {
      setOk(null);
      setError(err instanceof ApiError ? err.message : 'Could not issue the loan');
    }
  }

  async function returnCopy(loanId: string) {
    setError(null);
    try {
      await apiFetch(`/library/loans/${loanId}/return`, { method: 'POST' });
      setOk('Copy returned successfully');
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not return the copy');
    }
  }

  // Available copies (not currently on loan)
  const availableCopies = rows.flatMap((book) =>
    (book.copies ?? []).map((copy) => ({
      copyId: copy.id,
      label: `${book.title} (Barcode: ${copy.barcode})`,
      isOnLoan: (copy.loans ?? []).length > 0,
    })),
  );

  return (
    <div className="space-y-4">
      {error ? <ErrorAlert>{error}</ErrorAlert> : null}
      {ok ? <SuccessAlert>{ok}</SuccessAlert> : null}

      <Card>
        <CardHeader title="Add a Book to Catalogue" description="Register a new book with its initial barcode copy." />
        <CardBody>
          <form className="grid gap-3 md:grid-cols-4 items-end" onSubmit={addBook}>
            <Input name="title" label="Book Title *" placeholder="e.g. Clean Code" required />
            <Input name="author" label="Author" placeholder="e.g. Robert Martin" />
            <Input name="barcode" label="Barcode *" placeholder="e.g. BK-1001" required />
            <Button type="submit">Add Book</Button>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Issue a Book Loan" description="Lend an available book copy to an enrolled student." />
        <CardBody>
          <form className="grid gap-3 md:grid-cols-4 items-end" onSubmit={loan}>
            <Select name="copyId" label="Select Book Copy *" required defaultValue="">
              <option value="">-- Choose Book Copy --</option>
              {availableCopies.map((c) => (
                <option key={c.copyId} value={c.copyId} disabled={c.isOnLoan}>
                  {c.label} {c.isOnLoan ? '(Currently Loaned)' : '(Available)'}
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

            <Input name="dueOn" type="date" label="Due Date *" required />
            <Button type="submit" disabled={availableCopies.length === 0 || students.length === 0}>
              Issue Loan
            </Button>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Library Catalogue" description={`Total ${rows.length} book titles in library`} />
        <CardBody>
          {loading ? <LoadingState /> : null}
          {!loading && rows.length === 0 ? <EmptyState label="No books in catalogue yet." /> : null}
          {rows.length > 0 ? (
            <Table className="dense-table">
              <THead>
                <TR>
                  <TH>Title & Author</TH>
                  <TH>Barcode</TH>
                  <TH>Status</TH>
                </TR>
              </THead>
              <TBody>
                {rows.flatMap((book) =>
                  (book.copies ?? []).map((copy) => (
                    <TR key={copy.id}>
                      <TD>
                        <span className="font-medium text-slate-900">{book.title}</span>
                        {book.author ? <span className="text-slate-500"> · {book.author}</span> : ''}
                      </TD>
                      <TD className="font-mono text-xs">{copy.barcode}</TD>
                      <TD>
                        {(copy.loans ?? []).length === 0 ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-100 text-emerald-800">
                            Available
                          </span>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-800">
                              On loan
                            </span>
                            {copy.loans?.[0]?.id ? (
                              <Button type="button" size="sm" variant="outline" onClick={() => void returnCopy(copy.loans[0]!.id)}>
                                Mark Returned
                              </Button>
                            ) : null}
                          </div>
                        )}
                      </TD>
                    </TR>
                  )),
                )}
              </TBody>
            </Table>
          ) : null}
        </CardBody>
      </Card>
    </div>
  );
}
