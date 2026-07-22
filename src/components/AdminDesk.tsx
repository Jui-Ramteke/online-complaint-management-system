import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Search, 
  Filter, 
  Sparkles, 
  UserPlus, 
  CheckCircle, 
  XCircle, 
  AlertOctagon, 
  Clock, 
  Edit3, 
  FileText,
  AlertTriangle,
  RefreshCw,
  Send,
  SlidersHorizontal
} from 'lucide-react';
import { Complaint, Category, Priority, Status, User } from '../types';

interface AdminDeskProps {
  currentUser: User;
  complaints: Complaint[];
  onUpdateComplaint: (
    id: string,
    data: {
      status?: Status;
      priority?: Priority;
      assignedTo?: string;
      resolutionNote?: string;
      updatedBy: string;
      note?: string;
    }
  ) => Promise<void>;
}

export const AdminDesk: React.FC<AdminDeskProps> = ({
  currentUser,
  complaints,
  onUpdateComplaint,
}) => {
  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [onlySlaBreached, setOnlySlaBreached] = useState(false);

  // Active Action Ticket Modal State
  const [selectedTicket, setSelectedTicket] = useState<Complaint | null>(null);
  const [assignedAgent, setAssignedAgent] = useState('');
  const [newStatus, setNewStatus] = useState<Status>('In Progress');
  const [newPriority, setNewPriority] = useState<Priority>('High');
  const [resolutionText, setResolutionText] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Agent Options
  const supportAgents = [
    'agent_suresh (Accounts)',
    'admin_devops (IT Infrastructure)',
    'lib_admin_priya (Campus Services)',
    'tech_lead_rahul (Hardware)',
    'admin_central (General Desk)'
  ];

  // Filtering Logic
  const filteredComplaints = complaints.filter((c) => {
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const matchId = c.id.toLowerCase().includes(q);
      const matchTitle = c.title.toLowerCase().includes(q);
      const matchUser = c.createdBy.toLowerCase().includes(q);
      if (!matchId && !matchTitle && !matchUser) return false;
    }
    if (categoryFilter !== 'ALL' && c.category !== categoryFilter) return false;
    if (priorityFilter !== 'ALL' && c.priority !== priorityFilter) return false;
    if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;

    if (onlySlaBreached) {
      const created = new Date(c.createdAt).getTime();
      const now = new Date().getTime();
      const hoursElapsed = (now - created) / (1000 * 3600);
      const isBreached =
        c.status !== 'Resolved' &&
        c.status !== 'Closed' &&
        c.status !== 'Rejected' &&
        hoursElapsed > c.slaHours;
      if (!isBreached) return false;
    }

    return true;
  });

  // Open Action Modal
  const openActionModal = (ticket: Complaint) => {
    setSelectedTicket(ticket);
    setAssignedAgent(ticket.assignedTo || supportAgents[0]);
    setNewStatus(ticket.status);
    setNewPriority(ticket.priority);
    setResolutionText(ticket.resolutionNote || '');
    setStatusNote('');
  };

  // AI Resolution Draft Handler
  const handleAiDraftResolution = async () => {
    if (!selectedTicket) return;
    setIsAiLoading(true);

    try {
      const res = await fetch('/api/ai/resolution-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: selectedTicket.title,
          description: selectedTicket.description,
          category: selectedTicket.category,
          priority: selectedTicket.priority,
        }),
      });
      const data = await res.json();
      if (data.draftNote) {
        setResolutionText(data.draftNote);
        setNewStatus('Resolved');
      }
    } catch (err) {
      console.error('Resolution assistant error:', err);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Submit Update
  const handleSaveUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;

    setIsUpdating(true);
    try {
      await onUpdateComplaint(selectedTicket.id, {
        status: newStatus,
        priority: newPriority,
        assignedTo: assignedAgent,
        resolutionNote: resolutionText,
        updatedBy: currentUser.username,
        note: statusNote || `Status updated to ${newStatus}`,
      });
      setSelectedTicket(null);
    } catch (err) {
      console.error('Update complaint error:', err);
    } finally {
      setIsUpdating(false);
    }
  };

  // SLA Calculation helper
  const getSlaStatus = (c: Complaint) => {
    if (c.status === 'Resolved' || c.status === 'Closed' || c.status === 'Rejected') {
      return { label: 'COMPLETED', color: 'bg-emerald-100 text-emerald-800' };
    }
    const created = new Date(c.createdAt).getTime();
    const now = new Date().getTime();
    const hoursElapsed = (now - created) / (1000 * 3600);
    const hoursRemaining = Math.round(c.slaHours - hoursElapsed);

    if (hoursRemaining < 0) {
      return { label: `BREACHED (${Math.abs(hoursRemaining)}h over)`, color: 'bg-red-100 text-red-800 font-bold' };
    } else if (hoursRemaining <= 12) {
      return { label: `SLA WARNING (${hoursRemaining}h left)`, color: 'bg-amber-100 text-amber-800 font-semibold' };
    } else {
      return { label: `SLA OK (${hoursRemaining}h left)`, color: 'bg-green-100 text-green-800' };
    }
  };

  return (
    <div className="space-y-6">
      {/* Admin Desk Banner */}
      <div className="bg-white rounded-xl p-6 border border-[#E5E7EB] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#F97316]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
              Administrator & Support Management Desk
            </span>
          </div>
          <h2 className="text-xl font-bold text-[#111827] mt-1">
            Central Complaint Queue & Ticket Routing
          </h2>
          <p className="text-xs text-[#6B7280]">
            Review all submitted complaints, assign specialists, update workflow stages, and apply AI resolution note drafting.
          </p>
        </div>

        {/* Total Summary Pills */}
        <div className="flex items-center space-x-2">
          <div className="px-3 py-1.5 bg-[#F5F5F7] rounded-lg border border-[#E5E7EB] text-center">
            <span className="block text-xs text-[#6B7280]">Total</span>
            <span className="font-mono font-bold text-sm text-[#111827]">{complaints.length}</span>
          </div>
          <div className="px-3 py-1.5 bg-amber-50 rounded-lg border border-amber-200 text-center">
            <span className="block text-xs text-amber-800">Pending</span>
            <span className="font-mono font-bold text-sm text-amber-900">
              {complaints.filter((c) => c.status !== 'Resolved' && c.status !== 'Closed').length}
            </span>
          </div>
          <div className="px-3 py-1.5 bg-emerald-50 rounded-lg border border-emerald-200 text-center">
            <span className="block text-xs text-emerald-800">Resolved</span>
            <span className="font-mono font-bold text-sm text-emerald-900">
              {complaints.filter((c) => c.status === 'Resolved' || c.status === 'Closed').length}
            </span>
          </div>
        </div>
      </div>

      {/* STAGE WORKFLOW PIPELINE BAR */}
      <div className="bg-white rounded-xl border border-[#E5E7EB] p-4 shadow-xs space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-[#111827] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#F97316]" />
            <span>Complaint Workflow Stage Pipeline (Click Stage to Open Queue)</span>
          </span>
          {statusFilter !== 'ALL' && (
            <button
              onClick={() => setStatusFilter('ALL')}
              className="text-[11px] text-[#F97316] font-bold hover:underline"
            >
              Reset Stage Filter
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs">
          {[
            { id: 'ALL', name: 'All Queue', stage: '0', count: complaints.length },
            { id: 'Open', name: 'Open', stage: '1', count: complaints.filter(c => c.status === 'Open').length },
            { id: 'Assigned', name: 'Assigned', stage: '2', count: complaints.filter(c => c.status === 'Assigned').length },
            { id: 'In Progress', name: 'In Progress', stage: '3', count: complaints.filter(c => c.status === 'In Progress').length },
            { id: 'Resolved', name: 'Resolved', stage: '4', count: complaints.filter(c => c.status === 'Resolved').length },
            { id: 'Closed', name: 'Closed', stage: '5', count: complaints.filter(c => c.status === 'Closed').length },
          ].map((stg) => {
            const isActive = statusFilter === stg.id;
            return (
              <button
                key={stg.id}
                type="button"
                onClick={() => setStatusFilter(stg.id)}
                className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isActive
                    ? 'bg-[#F97316] text-white border-[#F97316] font-bold shadow-xs'
                    : 'bg-[#F5F5F7] border-[#E5E7EB] text-[#111827] hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] opacity-80 mb-0.5">
                  <span>{stg.stage === '0' ? 'OVERVIEW' : `STAGE ${stg.stage}`}</span>
                  <span className={`px-1.5 py-0.2 rounded-full font-bold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-800'
                  }`}>
                    {stg.count}
                  </span>
                </div>
                <div className="text-xs font-bold truncate">{stg.name}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="bg-white rounded-xl border border-[#E5E7EB] p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-[#111827] flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#F97316]" />
            <span>Search & Filter Desk</span>
          </span>

          <label className="flex items-center space-x-2 text-xs font-medium text-red-600 cursor-pointer">
            <input
              type="checkbox"
              checked={onlySlaBreached}
              onChange={(e) => setOnlySlaBreached(e.target.checked)}
              className="rounded border-[#E5E7EB] text-red-600 focus:ring-red-500"
            />
            <span>Show SLA Breached Only</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {/* Keyword Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#6B7280] absolute left-3 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search ID, Title, User..."
              className="w-full pl-9 pr-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-lg text-xs focus:bg-white focus:ring-2 focus:ring-[#F97316]"
            />
          </div>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-lg text-xs focus:bg-white focus:ring-2 focus:ring-[#F97316]"
          >
            <option value="ALL">All Categories</option>
            <option value="Technical">Technical</option>
            <option value="Billing">Billing</option>
            <option value="Service">Service</option>
            <option value="Product">Product</option>
            <option value="Infrastructure">Infrastructure</option>
            <option value="Other">Other</option>
          </select>

          {/* Priority Filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-lg text-xs focus:bg-white focus:ring-2 focus:ring-[#F97316]"
          >
            <option value="ALL">All Priorities</option>
            <option value="Critical">Critical (P1)</option>
            <option value="High">High (P2)</option>
            <option value="Medium">Medium (P3)</option>
            <option value="Low">Low (P4)</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-lg text-xs focus:bg-white focus:ring-2 focus:ring-[#F97316]"
          >
            <option value="ALL">All Statuses</option>
            <option value="Open">Open</option>
            <option value="Assigned">Assigned</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* COMPLAINTS QUEUE TABLE */}
      <div className="bg-white rounded-xl border border-[#E5E7EB] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F5F5F7] text-[11px] font-bold uppercase tracking-wider text-[#6B7280] border-b border-[#E5E7EB]">
                <th className="py-3 px-4">Ticket ID</th>
                <th className="py-3 px-4">Title & Complainant</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Assigned Agent</th>
                <th className="py-3 px-4">SLA Clock</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] text-xs">
              {filteredComplaints.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-[#6B7280]">
                    No complaints match the selected filter criteria.
                  </td>
                </tr>
              ) : (
                filteredComplaints.map((c) => {
                  const sla = getSlaStatus(c);
                  return (
                    <tr key={c.id} className="hover:bg-[#F5F5F7]/50 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-[#F97316]">{c.id}</td>
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="font-bold text-[#111827] truncate">{c.title}</div>
                        <div className="text-[11px] text-[#6B7280]">By {c.createdBy}</div>
                      </td>
                      <td className="py-3.5 px-4 text-[#111827] font-medium">{c.category}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            c.priority === 'Critical'
                              ? 'bg-red-100 text-red-800'
                              : c.priority === 'High'
                              ? 'bg-orange-100 text-orange-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {c.priority}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold border bg-white text-[#111827]">
                          {c.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-[#111827]">
                        {c.assignedTo || 'Unassigned'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] ${sla.color}`}>
                          {sla.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => openActionModal(c)}
                          className="px-3 py-1.5 bg-[#F97316] hover:bg-[#EA580C] text-white font-bold rounded-lg text-[11px] shadow-xs transition-all"
                        >
                          Manage Ticket
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MANAGE TICKET ACTION MODAL */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-[#E5E7EB] space-y-5 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <div>
                <span className="font-mono text-xs font-bold text-[#F97316]">
                  {selectedTicket.id}
                </span>
                <h3 className="text-lg font-bold text-[#111827]">{selectedTicket.title}</h3>
              </div>
              <button
                onClick={() => setSelectedTicket(null)}
                className="text-gray-400 hover:text-gray-600 font-bold text-lg px-2"
              >
                ✕
              </button>
            </div>

            {/* Description Summary */}
            <div className="bg-[#F5F5F7] p-3.5 rounded-lg border border-[#E5E7EB] text-xs space-y-1">
              <span className="font-bold text-[#111827]">Grievance Context:</span>
              <p className="text-[#6B7280] leading-relaxed">{selectedTicket.description}</p>
            </div>

            <form onSubmit={handleSaveUpdate} className="space-y-4 text-xs">
              {/* Quick Stage Stepper Selector */}
              <div>
                <label className="block font-bold text-[#111827] mb-1.5 uppercase tracking-wider">
                  Quick Stage Selector (Click to Jump Stage)
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {[
                    { num: 1, name: 'Open' },
                    { num: 2, name: 'Assigned' },
                    { num: 3, name: 'In Progress' },
                    { num: 4, name: 'Resolved' },
                    { num: 5, name: 'Closed' }
                  ].map((stg) => {
                    const isSelected = newStatus === stg.name;
                    return (
                      <button
                        key={stg.name}
                        type="button"
                        onClick={() => setNewStatus(stg.name as Status)}
                        className={`p-2 rounded-lg border text-center transition-all text-[11px] cursor-pointer ${
                          isSelected
                            ? 'bg-[#F97316] text-white font-bold border-[#F97316] shadow-xs'
                            : 'bg-[#F5F5F7] text-[#111827] border-[#E5E7EB] hover:bg-gray-100'
                        }`}
                      >
                        <div className="text-[9px] opacity-80 font-mono">Stage {stg.num}</div>
                        <div className="font-bold truncate">{stg.name}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Assign Specialist & Priority */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-[#111827] mb-1 uppercase tracking-wider">
                    Assign Support Specialist
                  </label>
                  <select
                    value={assignedAgent}
                    onChange={(e) => setAssignedAgent(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-lg text-xs"
                  >
                    {supportAgents.map((ag) => (
                      <option key={ag} value={ag}>
                        {ag}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#111827] mb-1 uppercase tracking-wider">
                    Workflow Status
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as Status)}
                    className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-lg text-xs"
                  >
                    <option value="Open">Open</option>
                    <option value="Assigned">Assigned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Closed">Closed</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
              </div>

              {/* Priority override */}
              <div>
                <label className="block font-bold text-[#111827] mb-1 uppercase tracking-wider">
                  SLA Priority Level
                </label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as Priority)}
                  className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-lg text-xs"
                >
                  <option value="Low">Low (SLA 96h)</option>
                  <option value="Medium">Medium (SLA 72h)</option>
                  <option value="High">High (SLA 48h)</option>
                  <option value="Critical">Critical (SLA 24h P1)</option>
                </select>
              </div>

              {/* Resolution Note Section */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-[#111827] uppercase tracking-wider">
                    Resolution Details & Action Taken
                  </label>
                  <button
                    type="button"
                    onClick={handleAiDraftResolution}
                    disabled={isAiLoading}
                    className="flex items-center space-x-1 text-[#F97316] hover:text-[#EA580C] font-bold text-[11px] bg-orange-50 px-2 py-1 rounded border border-orange-200"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>{isAiLoading ? 'Drafting...' : 'AI Resolution Assistant'}</span>
                  </button>
                </div>

                <textarea
                  value={resolutionText}
                  onChange={(e) => setResolutionText(e.target.value)}
                  rows={3}
                  placeholder="Explain resolution steps, root cause fix, or closing reason..."
                  className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-lg text-xs text-[#111827]"
                />
              </div>

              {/* Internal Audit Note */}
              <div>
                <label className="block font-bold text-[#111827] mb-1 uppercase tracking-wider">
                  Audit Remark Log Entry
                </label>
                <input
                  type="text"
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="e.g. Reassigned ticket to IT team following P1 escalation."
                  className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-lg text-xs"
                />
              </div>

              {/* Modal Buttons */}
              <div className="flex justify-end space-x-2 pt-3 border-t border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  className="px-4 py-2 bg-[#F5F5F7] hover:bg-gray-200 text-[#111827] font-semibold text-xs rounded-lg transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-5 py-2 bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-xs rounded-lg shadow-xs transition-all flex items-center space-x-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isUpdating ? 'Saving...' : 'Save Workflow Update'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
