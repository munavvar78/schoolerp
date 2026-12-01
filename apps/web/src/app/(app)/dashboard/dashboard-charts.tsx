'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardBody, CardHeader } from '@/components/ui/card';

export type DashboardChartsProps = {
  family: boolean;
  showFees: boolean;
  attendanceTrend: Array<{ date: string; percentage: number }>;
  feeChart: Array<{ name: string; amount: number }>;
  subjectAverages: Array<{ subject: string; average: number }>;
};

export function DashboardCharts({
  family,
  showFees,
  attendanceTrend,
  feeChart,
  subjectAverages,
}: DashboardChartsProps) {
  return (
    <>
      <Card>
        <CardHeader
          title="Attendance trend"
          description={family ? 'Present % for linked students' : 'Campus daily present %'}
        />
        <CardBody className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={attendanceTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="percentage" stroke="#4f46e5" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </CardBody>
      </Card>

      {showFees ? (
        <Card>
          <CardHeader
            title="Fee collection vs demand"
            description={family ? 'Linked students, amounts in INR' : 'Amounts in INR'}
          />
          <CardBody className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={feeChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => `₹${v.toLocaleString('en-IN')}`} />
                <Bar dataKey="amount" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
      ) : null}

      <Card>
        <CardHeader
          title="Subject averages"
          description={family ? 'Published exam averages for linked students' : 'Weighted exam averages %'}
        />
        <CardBody className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={subjectAverages}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="subject" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="average" fill="#0f766e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardBody>
      </Card>
    </>
  );
}

