import React from 'react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  CartesianGrid 
} from 'recharts';
import { Complaint, Feedback } from '../types';
import { Activity, Clock, CheckCircle, AlertTriangle, Star, ShieldCheck } from 'lucide-react';

interface AnalyticsDashboardProps {
  complaints: Complaint[];
  feedbacks: Feedback[];
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  complaints,
  feedbacks,
}) => {
  // Metric Calculations
  const total = complaints.length;
  const resolved = complaints.filter(
    (c) => c.status === 'Resolved' || c.status === 'Closed'
  ).length;
  const pending = complaints.filter(
    (c) => c.status === 'Open' || c.status === 'Assigned' || c.status === 'In Progress'
  ).length;

  const breached = complaints.filter((c) => {
    if (c.status === 'Resolved' || c.status === 'Closed' || c.status === 'Rejected') return false;
    const hoursElapsed = (Date.now() - new Date(c.createdAt).getTime()) / (1000 * 3600);
    return hoursElapsed > c.slaHours;
  }).length;

  const slaComplianceRate =
    total > 0 ? (((total - breached) / total) * 100).toFixed(1) : '100.0';

  const avgRating =
    feedbacks.length > 0
      ? (feedbacks.reduce((acc, f) => acc + f.rating, 0) / feedbacks.length).toFixed(1)
      : '4.8';

  // Status Distribution Data for Pie Chart
  const statusCounts: Record<string, number> = {};
  complaints.forEach((c) => {
    statusCounts[c.status] = (statusCounts[c.status] || 0) + 1;
  });

  const pieData = Object.keys(statusCounts).map((st) => ({
    name: st,
    value: statusCounts[st],
  }));

  const PIE_COLORS: Record<string, string> = {
    Open: '#3B82F6',
    Assigned: '#A855F7',
    'In Progress': '#F97316',
    Resolved: '#16A34A',
    Closed: '#6B7280',
    Rejected: '#EF4444',
  };

  // Category Distribution Data
  const categoryCounts: Record<string, { total: number; resolved: number }> = {};
  complaints.forEach((c) => {
    if (!categoryCounts[c.category]) {
      categoryCounts[c.category] = { total: 0, resolved: 0 };
    }
    categoryCounts[c.category].total += 1;
    if (c.status === 'Resolved' || c.status === 'Closed') {
      categoryCounts[c.category].resolved += 1;
    }
  });

  const barData = Object.keys(categoryCounts).map((cat) => ({
    category: cat,
    Total: categoryCounts[cat].total,
    Resolved: categoryCounts[cat].resolved,
  }));

  // Priority Distribution Data
  const priorityCounts: Record<string, number> = {
    Critical: 0,
    High: 0,
    Medium: 0,
    Low: 0,
  };
  complaints.forEach((c) => {
    if (priorityCounts[c.priority] !== undefined) {
      priorityCounts[c.priority] += 1;
    }
  });

  const priorityData = Object.keys(priorityCounts).map((pr) => ({
    priority: pr,
    Tickets: priorityCounts[pr],
  }));

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-white rounded-xl p-6 border border-[#E5E7EB] shadow-xs flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#F97316]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
              Workflow & SLA Analytics Dashboard
            </span>
          </div>
          <h2 className="text-xl font-bold text-[#111827] mt-1">
            System Metrics & SLA Performance
          </h2>
          <p className="text-xs text-[#6B7280]">
            Real-time analytics on ticket lifecycle transitions, category volume, and resolution SLA compliance rates.
          </p>
        </div>
      </div>

      {/* KPI STATS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Tickets */}
        <div className="bg-white p-4 rounded-xl border border-[#E5E7EB] shadow-xs flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-[#F5F5F7] text-[#F97316] flex items-center justify-center font-bold">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">Total Tickets</span>
            <div className="text-xl font-extrabold text-[#111827]">{total}</div>
          </div>
        </div>

        {/* Pending Tickets */}
        <div className="bg-white p-4 rounded-xl border border-[#E5E7EB] shadow-xs flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">Active Queue</span>
            <div className="text-xl font-extrabold text-[#111827]">{pending}</div>
          </div>
        </div>

        {/* Resolved Tickets */}
        <div className="bg-white p-4 rounded-xl border border-[#E5E7EB] shadow-xs flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">Resolved</span>
            <div className="text-xl font-extrabold text-[#111827]">{resolved}</div>
          </div>
        </div>

        {/* SLA Compliance */}
        <div className="bg-white p-4 rounded-xl border border-[#E5E7EB] shadow-xs flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">SLA Rate</span>
            <div className="text-xl font-extrabold text-[#111827]">{slaComplianceRate}%</div>
          </div>
        </div>

        {/* CSAT Rating */}
        <div className="bg-white p-4 rounded-xl border border-[#E5E7EB] shadow-xs flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-500 flex items-center justify-center font-bold">
            <Star className="w-5 h-5 fill-amber-500" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">CSAT Rating</span>
            <div className="text-xl font-extrabold text-[#111827]">{avgRating} / 5.0</div>
          </div>
        </div>
      </div>

      {/* CHARTS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution Pie Chart */}
        <div className="bg-white p-5 rounded-xl border border-[#E5E7EB] shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider">
            Complaint Lifecycle Status Breakdown
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  innerRadius={45}
                  paddingAngle={4}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={PIE_COLORS[entry.name] || '#F97316'} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Resolution Bar Chart */}
        <div className="bg-white p-5 rounded-xl border border-[#E5E7EB] shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider">
            Ticket Volume vs Resolution by Category
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Total" fill="#F97316" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Resolved" fill="#16A34A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Priority Distribution Bar Chart */}
      <div className="bg-white p-5 rounded-xl border border-[#E5E7EB] shadow-xs space-y-3">
        <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider">
          SLA Priority Matrix & Urgency Distribution
        </h3>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={priorityData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis dataKey="priority" type="category" tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="Tickets" fill="#F97316" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
