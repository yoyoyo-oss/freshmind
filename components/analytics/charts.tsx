'use client';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts';
import type { InsightsSummary } from '@/lib/ai/food-analysis';

const GREEN = '#315C45';
const SAGE = '#A9C5A7';
const WARN = '#E5A34B';
const DANGER = '#D96B5F';
const CAT_COLORS: Record<string, string> = { Vegetables: '#315C45', Fruits: '#E5A34B', Dairy: '#7FA3C0', Meat: '#D96B5F', Eggs: '#D8C27A', Other: '#A9AFA5' };

const tooltipStyle = { borderRadius: 14, border: '1px solid #E8EAE3', boxShadow: '0 8px 24px -12px rgba(32,40,32,.2)', fontSize: 12 };
const axis = { fontSize: 12, fill: '#858B82' };

export function WeeklyUsageChart({ data }: { data: InsightsSummary['weekly'] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#E8EAE3" />
        <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} />
        <YAxis width={32} allowDecimals={false} tick={axis} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#EAF1E8' }} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="used" name="Ingredients used" fill={SAGE} radius={[8, 8, 0, 0]} />
        <Bar dataKey="expiring" name="…while expiring" fill={GREEN} radius={[8, 8, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function MonthlyWasteChart({ data }: { data: InsightsSummary['monthlyWaste'] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#E8EAE3" />
        <XAxis dataKey="month" tick={axis} tickLine={false} axisLine={false} />
        <YAxis width={52} tick={axis} tickLine={false} axisLine={false} unit=" kg" />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#FBEAE8' }} formatter={(v: number, _n, p) => [`${v} kg (${p.payload.items} items)`, 'Wasted']} />
        <Bar dataKey="kg" name="Wasted (kg)" fill={DANGER} radius={[8, 8, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function CategoryChart({ data }: { data: InsightsSummary['byCategory'] }) {
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie data={data} dataKey="kg" nameKey="category" innerRadius={58} outerRadius={92} paddingAngle={3} stroke="none" isAnimationActive={false}>
            {data.map((d) => <Cell key={d.category} fill={CAT_COLORS[d.category] ?? SAGE} />)}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} formatter={(v: number, n) => [`${v} kg`, n]} />
        </PieChart>
      </ResponsiveContainer>
      <ul className="w-full space-y-2 text-sm sm:w-48">
        {data.map((d) => (
          <li key={d.category} className="flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ background: CAT_COLORS[d.category] ?? SAGE }} /><span className="flex-1">{d.category}</span><span className="tabular text-muted">{d.kg} kg</span></li>
        ))}
      </ul>
    </div>
  );
}

export function ExpiringTrendChart({ data }: { data: InsightsSummary['expiringTrend'] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#E8EAE3" />
        <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} />
        <YAxis width={32} allowDecimals={false} tick={axis} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={tooltipStyle} />
        <Line type="monotone" dataKey="count" name="Expiring items used" stroke={WARN} strokeWidth={3} dot={{ r: 4, fill: WARN, strokeWidth: 0 }} activeDot={{ r: 6 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}
