import React, { useState, useEffect } from 'react';
import { 
  PlusCircle, 
  Search, 
  Sparkles, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Star, 
  Send, 
  FileText, 
  MessageSquare,
  ChevronRight,
  ShieldAlert,
  Calendar,
  User,
  ArrowRight,
  UserCheck,
  Edit3,
  Save,
  Phone,
  Mail,
  Building,
  GraduationCap,
  Bell,
  CheckCircle
} from 'lucide-react';
import { Complaint, Category, Priority, Status, User as UserType } from '../types';

interface UserPortalProps {
  currentUser: UserType;
  complaints: Complaint[];
  onSubmitComplaint: (data: {
    title: string;
    description: string;
    category: Category;
    priority: Priority;
    createdBy: string;
    userEmail: string;
  }) => Promise<Complaint>;
  onSubmitFeedback: (complaintId: string, rating: number, comments: string) => Promise<void>;
  onTrackComplaint: (id: string) => void;
  onUpdateProfile?: (updatedUser: UserType) => void;
}

export const UserPortal: React.FC<UserPortalProps> = ({
  currentUser,
  complaints,
  onSubmitComplaint,
  onSubmitFeedback,
  onTrackComplaint,
  onUpdateProfile
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'submit' | 'track' | 'list' | 'profile'>('submit');

  // Profile Form State
  const [profileFullName, setProfileFullName] = useState(currentUser.fullName);
  const [profileUsername, setProfileUsername] = useState(currentUser.username);
  const [profileEmail, setProfileEmail] = useState(currentUser.email);
  const [profilePhone, setProfilePhone] = useState(currentUser.phone || '+1 (555) 234-5678');
  const [profileDepartment, setProfileDepartment] = useState(currentUser.department || 'Computer Science & Engineering');
  const [profileStudentId, setProfileStudentId] = useState(currentUser.studentId || 'STU-2026-8891');
  const [profileAcademicYear, setProfileAcademicYear] = useState(currentUser.academicYear || '3rd Year - Semester 6');
  const [profileBio, setProfileBio] = useState(currentUser.bio || 'Passionate computer science student & campus hostel resident.');
  const [profileNotifyEmail, setProfileNotifyEmail] = useState(currentUser.notifyEmail ?? true);
  const [profileNotifySms, setProfileNotifySms] = useState(currentUser.notifySms ?? true);
  const [isProfileSaving, setIsProfileSaving] = useState(false);
  const [profileSaveSuccess, setProfileSaveSuccess] = useState(false);

  // Sync profile form state when currentUser updates
  useEffect(() => {
    setProfileFullName(currentUser.fullName);
    setProfileUsername(currentUser.username);
    setProfileEmail(currentUser.email);
    if (currentUser.phone) setProfilePhone(currentUser.phone);
    if (currentUser.department) setProfileDepartment(currentUser.department);
    if (currentUser.studentId) setProfileStudentId(currentUser.studentId);
    if (currentUser.academicYear) setProfileAcademicYear(currentUser.academicYear);
    if (currentUser.bio) setProfileBio(currentUser.bio);
    if (currentUser.notifyEmail !== undefined) setProfileNotifyEmail(currentUser.notifyEmail);
    if (currentUser.notifySms !== undefined) setProfileNotifySms(currentUser.notifySms);
  }, [currentUser]);

  // New Complaint Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>('Technical');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiReasoning, setAiReasoning] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdReceipt, setCreatedReceipt] = useState<Complaint | null>(null);

  // Tracking State
  const [searchId, setSearchId] = useState('');
  const [trackedComplaint, setTrackedComplaint] = useState<Complaint | null>(null);
  const [searchError, setSearchError] = useState('');

  // Feedback Modal State
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackComments, setFeedbackComments] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [isFeedbackSubmitting, setIsFeedbackSubmitting] = useState(false);

  // Stage Filter & Modal State
  const [listStageFilter, setListStageFilter] = useState<string>('ALL');
  const [selectedStageDetail, setSelectedStageDetail] = useState<{
    stageNum: number;
    stageName: Status;
    description: string;
    log?: any;
    isCurrent: boolean;
    isPassed: boolean;
  } | null>(null);

  // AI Categorize Handler
  const handleAiCategorize = async () => {
    if (!description || description.trim().length < 10) {
      alert('Please enter at least 10 characters in the description field for AI analysis.');
      return;
    }

    setIsAiLoading(true);
    setAiReasoning('');
    try {
      const res = await fetch('/api/ai/categorize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description }),
      });
      const data = await res.json();
      if (data.category) setCategory(data.category);
      if (data.priority) setPriority(data.priority);
      if (data.suggestedTitle && (!title || title.trim() === '')) {
        setTitle(data.suggestedTitle);
      }
      if (data.reasoning) {
        setAiReasoning(data.reasoning);
      }
    } catch (err) {
      console.warn('Backend API unavailable, using client-side rule engine:', err);
      const descLower = description.toLowerCase();
      let fallbackCat: Category = 'Technical';
      if (descLower.includes('pay') || descLower.includes('fee') || descLower.includes('bill') || descLower.includes('refund') || descLower.includes('scholarship')) {
        fallbackCat = 'Billing';
      } else if (descLower.includes('hostel') || descLower.includes('water') || descLower.includes('power') || descLower.includes('wifi') || descLower.includes('ac') || descLower.includes('pipe') || descLower.includes('door')) {
        fallbackCat = 'Infrastructure';
      } else if (descLower.includes('food') || descLower.includes('canteen') || descLower.includes('bus') || descLower.includes('library') || descLower.includes('clean') || descLower.includes('service')) {
        fallbackCat = 'Service';
      } else if (descLower.includes('hardware') || descLower.includes('lab') || descLower.includes('pc') || descLower.includes('projector')) {
        fallbackCat = 'Product';
      }

      let fallbackPrio: Priority = 'Medium';
      if (descLower.includes('urgent') || descLower.includes('emergency') || descLower.includes('critical') || descLower.includes('fire') || descLower.includes('leak')) {
        fallbackPrio = 'Critical';
      } else if (descLower.includes('high') || descLower.includes('broken') || descLower.includes('fail') || descLower.includes('slow')) {
        fallbackPrio = 'High';
      }

      setCategory(fallbackCat);
      setPriority(fallbackPrio);
      if (!title || title.trim() === '') {
        const clean = description.trim().replace(/^[^a-zA-Z0-9]+/, '');
        setTitle(clean.slice(0, 50) + (clean.length > 50 ? '...' : ''));
      }
      setAiReasoning('Client-side rule-based analysis (Offline mode active)');
    } finally {
      setIsAiLoading(false);
    }
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    setIsSubmitting(true);
    try {
      const newTicket = await onSubmitComplaint({
        title,
        description,
        category,
        priority,
        createdBy: currentUser.fullName ? `${currentUser.fullName} (${currentUser.username})` : currentUser.username,
        userEmail: currentUser.email,
      });
      setCreatedReceipt(newTicket);
      setTitle('');
      setDescription('');
      setAiReasoning('');
    } catch (err) {
      console.error('Submit complaint error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Track Handler
  const handleTrackSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchId.trim()) return;

    const found = complaints.find(
      (c) => c.id.toLowerCase() === searchId.trim().toLowerCase()
    );
    if (found) {
      setTrackedComplaint(found);
      setSearchError('');
    } else {
      setTrackedComplaint(null);
      setSearchError(`No complaint found with Ticket ID: ${searchId}`);
    }
  };

  // Feedback Handler
  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackedComplaint) return;

    setIsFeedbackSubmitting(true);
    try {
      await onSubmitFeedback(trackedComplaint.id, feedbackRating, feedbackComments);
      setFeedbackSubmitted(true);
    } catch (err) {
      console.error('Feedback error:', err);
    } finally {
      setIsFeedbackSubmitting(false);
    }
  };

  // Lifecycle Status Color Mapping
  const getStatusBadge = (status: Status) => {
    switch (status) {
      case 'Open':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Assigned':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'In Progress':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Resolved':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Closed':
        return 'bg-gray-100 text-gray-700 border-gray-300';
      case 'Rejected':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  // Priority Badge
  const getPriorityBadge = (priority: Priority) => {
    switch (priority) {
      case 'Critical':
        return 'bg-red-100 text-red-800 font-bold';
      case 'High':
        return 'bg-orange-100 text-orange-800 font-semibold';
      case 'Medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'Low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Profile Save Handler
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProfileSaving(true);

    const updatedUser: UserType = {
      ...currentUser,
      fullName: profileFullName,
      username: profileUsername,
      email: profileEmail,
      phone: profilePhone,
      department: profileDepartment,
      studentId: profileStudentId,
      academicYear: profileAcademicYear,
      bio: profileBio,
      notifyEmail: profileNotifyEmail,
      notifySms: profileNotifySms,
    };

    if (onUpdateProfile) {
      onUpdateProfile(updatedUser);
    }

    setTimeout(() => {
      setIsProfileSaving(false);
      setProfileSaveSuccess(true);
      setTimeout(() => setProfileSaveSuccess(false), 4000);
    }, 300);
  };

  return (
    <div className="space-y-6">
      {/* Student Module Intro Card */}
      <div className="bg-white rounded-xl p-6 border border-[#E5E7EB] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A] animate-pulse"></span>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
              User Portal & Service Desk
            </span>
          </div>
          <h2 className="text-xl font-bold text-[#111827] mt-1">
            Welcome, {currentUser.fullName} ({currentUser.username})
          </h2>
          <p className="text-sm text-[#6B7280] mt-0.5">
            Submit new grievances, track ticket progress in real-time, manage your student profile, or review resolution receipts.
          </p>
        </div>

        {/* Sub Navigation */}
        <div className="flex bg-[#F5F5F7] p-1 rounded-lg border border-[#E5E7EB]">
          <button
            onClick={() => setActiveSubTab('submit')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              activeSubTab === 'submit'
                ? 'bg-white text-[#F97316] shadow-xs'
                : 'text-[#6B7280] hover:text-[#111827]'
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Submit Complaint</span>
          </button>
          <button
            onClick={() => setActiveSubTab('track')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              activeSubTab === 'track'
                ? 'bg-white text-[#F97316] shadow-xs'
                : 'text-[#6B7280] hover:text-[#111827]'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Track Status</span>
          </button>
          <button
            onClick={() => setActiveSubTab('list')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              activeSubTab === 'list'
                ? 'bg-white text-[#F97316] shadow-xs'
                : 'text-[#6B7280] hover:text-[#111827]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>My Complaints ({complaints.length})</span>
          </button>
          <button
            onClick={() => setActiveSubTab('profile')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
              activeSubTab === 'profile'
                ? 'bg-white text-[#F97316] shadow-xs font-bold'
                : 'text-[#6B7280] hover:text-[#111827]'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5 text-[#F97316]" />
            <span>Make / Edit Profile</span>
          </button>
        </div>
      </div>

      {/* SUB-TAB 1: SUBMIT COMPLAINT FORM */}
      {activeSubTab === 'submit' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-[#E5E7EB] p-6 shadow-xs">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E5E7EB]">
              <div>
                <h3 className="text-lg font-bold text-[#111827]">Register New Complaint</h3>
                <p className="text-xs text-[#6B7280]">
                  Fill in grievance details or use Gemini AI to automatically categorize and assign priority.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAiCategorize}
                disabled={isAiLoading || !description}
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-[#F97316] text-xs font-bold rounded-lg border border-orange-200 transition-all disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isAiLoading ? 'Analyzing...' : 'AI Auto-Categorize'}</span>
              </button>
            </div>

            {aiReasoning && (
              <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 flex items-start space-x-2">
                <Sparkles className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Gemini AI Recommendation: </span>
                  {aiReasoning}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
                  Complaint Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Exam Fee Portal Transaction Failure"
                  required
                  className="w-full px-3.5 py-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-lg text-sm text-[#111827] focus:outline-hidden focus:ring-2 focus:ring-[#F97316] focus:bg-white transition-all"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
                  Detailed Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  placeholder="Describe what happened, error message, location/system, time of issue..."
                  required
                  className="w-full px-3.5 py-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-lg text-sm text-[#111827] focus:outline-hidden focus:ring-2 focus:ring-[#F97316] focus:bg-white transition-all"
                />
              </div>

              {/* Category & Priority Selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Category)}
                    className="w-full px-3.5 py-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-lg text-sm text-[#111827] focus:outline-hidden focus:ring-2 focus:ring-[#F97316] focus:bg-white transition-all"
                  >
                    <option value="Technical">Technical & IT Systems</option>
                    <option value="Billing">Billing & Finance</option>
                    <option value="Service">Campus Services</option>
                    <option value="Product">Hardware & Software</option>
                    <option value="Infrastructure">Infrastructure & Facilities</option>
                    <option value="Other">Other / General</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
                    Priority Level
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Priority)}
                    className="w-full px-3.5 py-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-lg text-sm text-[#111827] focus:outline-hidden focus:ring-2 focus:ring-[#F97316] focus:bg-white transition-all"
                  >
                    <option value="Low">Low (SLA 96 Hours)</option>
                    <option value="Medium">Medium (SLA 72 Hours)</option>
                    <option value="High">High (SLA 48 Hours)</option>
                    <option value="Critical">Critical (SLA 24 Hours P1)</option>
                  </select>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting || !title || !description}
                  className="w-full py-3 px-4 bg-[#F97316] hover:bg-[#EA580C] text-white font-bold rounded-lg shadow-xs transition-all flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? 'Generating Ticket...' : 'Submit Complaint Ticket'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* SLA & Guidelines Sidebar */}
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-[#E5E7EB] p-5 shadow-xs">
              <h4 className="text-sm font-bold text-[#111827] flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-[#F97316]" />
                <span>Service Level Agreements (SLA)</span>
              </h4>
              <div className="space-y-2 text-xs text-[#6B7280]">
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-100 flex items-center justify-between text-red-900">
                  <span className="font-semibold">Critical Priority</span>
                  <span className="font-bold">24 Hours Target</span>
                </div>
                <div className="p-2.5 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-between text-orange-900">
                  <span className="font-semibold">High Priority</span>
                  <span className="font-bold">48 Hours Target</span>
                </div>
                <div className="p-2.5 rounded-lg bg-yellow-50 border border-yellow-100 flex items-center justify-between text-yellow-900">
                  <span className="font-semibold">Medium Priority</span>
                  <span className="font-bold">72 Hours Target</span>
                </div>
                <div className="p-2.5 rounded-lg bg-green-50 border border-green-100 flex items-center justify-between text-green-900">
                  <span className="font-semibold">Low Priority</span>
                  <span className="font-bold">96 Hours Target</span>
                </div>
              </div>
            </div>

            {/* AI Assistant Tip */}
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl border border-orange-200 p-5 shadow-xs">
              <div className="flex items-center space-x-2 text-[#F97316] font-bold text-sm mb-2">
                <Sparkles className="w-4 h-4" />
                <span>AI Categorization Engine</span>
              </div>
              <p className="text-xs text-[#6B7280] leading-relaxed">
                Our server-side Gemini AI model evaluates complaint text against industry standard ITIL categories and urgency levels to assign correct routing.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* COMPLAINT RECEIPT MODAL */}
      {createdReceipt && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#E5E7EB] space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <div className="flex items-center space-x-2 text-emerald-600 font-bold text-lg">
                <CheckCircle2 className="w-6 h-6" />
                <span>Complaint Ticket Created</span>
              </div>
              <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full">
                SUCCESS
              </span>
            </div>

            <div className="bg-[#F5F5F7] rounded-xl p-4 space-y-2 text-sm border border-[#E5E7EB]">
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Unique Ticket ID:</span>
                <span className="font-mono font-bold text-[#F97316] text-base">{createdReceipt.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Title:</span>
                <span className="font-semibold text-[#111827]">{createdReceipt.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Category:</span>
                <span className="font-semibold text-[#111827]">{createdReceipt.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Target Resolution SLA:</span>
                <span className="font-semibold text-[#111827]">{createdReceipt.slaHours} Hours</span>
              </div>
            </div>

            <p className="text-xs text-[#6B7280] text-center">
              A copy of this acknowledgement has been logged in the system database. Keep your Ticket ID for tracking.
            </p>

            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={() => {
                  setTrackedComplaint(createdReceipt);
                  setCreatedReceipt(null);
                  setActiveSubTab('track');
                }}
                className="px-4 py-2 bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-xs rounded-lg transition-all"
              >
                Track Ticket Status
              </button>
              <button
                onClick={() => setCreatedReceipt(null)}
                className="px-4 py-2 bg-[#F5F5F7] hover:bg-gray-200 text-[#111827] font-semibold text-xs rounded-lg transition-all"
              >
                Close Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: TRACK STATUS BY ID */}
      {activeSubTab === 'track' && (
        <div className="space-y-6">
          {/* Search Box */}
          <div className="bg-white rounded-xl border border-[#E5E7EB] p-6 shadow-xs max-w-2xl mx-auto">
            <h3 className="text-lg font-bold text-[#111827] mb-2 text-center">
              Track Complaint Status by Ticket ID
            </h3>
            <p className="text-xs text-[#6B7280] mb-4 text-center">
              Enter your unique Complaint Ticket ID (e.g., CMP-2026-1001) to view status, assigned support agent, and resolution audit trail.
            </p>

            <form onSubmit={handleTrackSearch} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value)}
                  placeholder="Enter Ticket ID (e.g. CMP-2026-1001)"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-lg text-sm text-[#111827] focus:outline-hidden focus:ring-2 focus:ring-[#F97316]"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-sm rounded-lg transition-all"
              >
                Track
              </button>
            </form>

            {searchError && (
              <p className="text-xs text-red-600 font-medium mt-3 text-center">{searchError}</p>
            )}
          </div>

          {/* Tracked Ticket View */}
          {trackedComplaint && (
            <div className="bg-white rounded-xl border border-[#E5E7EB] p-6 shadow-xs space-y-6">
              {/* Header Details */}
              <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-[#E5E7EB] gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-lg text-[#F97316]">
                      {trackedComplaint.id}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${getStatusBadge(trackedComplaint.status)}`}>
                      {trackedComplaint.status}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-xs ${getPriorityBadge(trackedComplaint.priority)}`}>
                      {trackedComplaint.priority} Priority
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-[#111827] mt-1">{trackedComplaint.title}</h3>
                </div>

                <div className="text-right text-xs text-[#6B7280]">
                  <p>Submitted: {new Date(trackedComplaint.createdAt).toLocaleString()}</p>
                  <p>Assigned Agent: <span className="font-semibold text-[#111827]">{trackedComplaint.assignedTo}</span></p>
                </div>
              </div>

              {/* Progress Lifecycle Stepper */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold text-[#111827] uppercase tracking-wider">
                    Complaint Lifecycle Progress (Click Stage to Inspect)
                  </h4>
                  <span className="text-[11px] text-[#6B7280]">
                    Current: <strong className="text-[#F97316]">{trackedComplaint.status}</strong>
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {[
                    { num: 1, name: 'Open', desc: 'Ticket registered into central queue and assigned initial SLA target.' },
                    { num: 2, name: 'Assigned', desc: 'Assigned to a specialized support agent or department administrator.' },
                    { num: 3, name: 'In Progress', desc: 'Investigation and corrective actions actively underway.' },
                    { num: 4, name: 'Resolved', desc: 'Resolution action applied and fix notes logged by support specialist.' },
                    { num: 5, name: 'Closed', desc: 'Ticket formally verified and archived with student feedback.' }
                  ].map((stg) => {
                    const stages = ['Open', 'Assigned', 'In Progress', 'Resolved', 'Closed'];
                    const currentIdx = stages.indexOf(trackedComplaint.status);
                    const idx = stg.num - 1;
                    const isPassed = currentIdx >= idx;
                    const isCurrent = currentIdx === idx;

                    // Find corresponding log entry if available
                    const matchedLog = trackedComplaint.statusHistory.find((h) => h.status === stg.name);

                    return (
                      <button
                        key={stg.name}
                        type="button"
                        onClick={() => {
                          setSelectedStageDetail({
                            stageNum: stg.num,
                            stageName: stg.name as Status,
                            description: stg.desc,
                            log: matchedLog,
                            isCurrent,
                            isPassed
                          });
                        }}
                        className={`p-3 rounded-xl border text-center transition-all cursor-pointer group hover:scale-[1.02] ${
                          isCurrent
                            ? 'bg-orange-50 border-[#F97316] text-[#F97316] font-bold shadow-xs ring-2 ring-[#F97316]/20'
                            : isPassed
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800 font-semibold hover:bg-emerald-100/60'
                            : 'bg-[#F5F5F7] border-[#E5E7EB] text-gray-500 hover:bg-gray-100'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px] font-mono mb-1 text-[#6B7280]">
                          <span>Stage {stg.num}</span>
                          {isCurrent && <span className="w-2 h-2 rounded-full bg-[#F97316] animate-pulse"></span>}
                          {isPassed && !isCurrent && <span className="text-emerald-600 font-bold">✓</span>}
                        </div>
                        <div className="text-sm font-bold truncate">{stg.name}</div>
                        <div className="text-[10px] opacity-75 mt-0.5 group-hover:underline">Click to view</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Stage Detail Modal */}
              {selectedStageDetail && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
                  <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E5E7EB] space-y-4">
                    <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
                      <div>
                        <span className="text-xs font-mono font-bold text-[#F97316]">
                          STAGE {selectedStageDetail.stageNum} OF 5
                        </span>
                        <h3 className="text-lg font-bold text-[#111827]">
                          {selectedStageDetail.stageName} Status Details
                        </h3>
                      </div>
                      <button
                        onClick={() => setSelectedStageDetail(null)}
                        className="text-gray-400 hover:text-gray-600 font-bold text-lg p-1"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div className="p-3 bg-[#F5F5F7] rounded-lg border border-[#E5E7EB]">
                        <span className="font-bold text-[#111827] block mb-1">Stage Workflow Objective:</span>
                        <p className="text-[#6B7280] leading-relaxed">{selectedStageDetail.description}</p>
                      </div>

                      <div className="p-3 bg-white border border-[#E5E7EB] rounded-lg space-y-1">
                        <div className="flex justify-between">
                          <span className="text-[#6B7280]">Lifecycle State:</span>
                          <span className={`font-bold ${
                            selectedStageDetail.isCurrent
                              ? 'text-[#F97316]'
                              : selectedStageDetail.isPassed
                              ? 'text-emerald-600'
                              : 'text-gray-400'
                          }`}>
                            {selectedStageDetail.isCurrent
                              ? 'CURRENT ACTIVE STAGE'
                              : selectedStageDetail.isPassed
                              ? 'COMPLETED'
                              : 'PENDING UPCOMING'}
                          </span>
                        </div>

                        {selectedStageDetail.log ? (
                          <>
                            <div className="flex justify-between pt-1 border-t border-gray-100">
                              <span className="text-[#6B7280]">Timestamp:</span>
                              <span className="font-mono text-[#111827]">
                                {new Date(selectedStageDetail.log.timestamp).toLocaleString()}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-[#6B7280]">Updated By:</span>
                              <span className="font-semibold text-[#111827]">{selectedStageDetail.log.updatedBy}</span>
                            </div>
                            <div className="pt-1 border-t border-gray-100">
                              <span className="text-[#6B7280] block">Action Note:</span>
                              <p className="font-medium text-[#111827] mt-0.5 bg-amber-50/50 p-2 rounded border border-amber-100">
                                {selectedStageDetail.log.note}
                              </p>
                            </div>
                          </>
                        ) : (
                          <p className="text-[#6B7280] italic pt-1 border-t border-gray-100">
                            {selectedStageDetail.isPassed
                              ? 'This stage was completed during ticket initialization.'
                              : 'This stage has not yet been reached for this complaint.'}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        onClick={() => setSelectedStageDetail(null)}
                        className="px-4 py-2 bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-xs rounded-lg transition-all"
                      >
                        Close Stage Inspector
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Description & Resolution */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#F5F5F7] p-4 rounded-lg border border-[#E5E7EB]">
                  <h5 className="text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
                    Grievance Description
                  </h5>
                  <p className="text-sm text-[#111827] leading-relaxed whitespace-pre-line">
                    {trackedComplaint.description}
                  </p>
                </div>

                <div className="bg-emerald-50/50 p-4 rounded-lg border border-emerald-200">
                  <h5 className="text-xs font-bold text-emerald-900 uppercase tracking-wider mb-1">
                    Resolution Details
                  </h5>
                  <p className="text-sm text-emerald-950 leading-relaxed">
                    {trackedComplaint.resolutionNote || 'No resolution note provided yet. Support specialist is working on this ticket.'}
                  </p>
                </div>
              </div>

              {/* Audit Trail History Logs */}
              <div>
                <h4 className="text-xs font-bold text-[#111827] uppercase tracking-wider mb-3">
                  Audit Log & History Trail
                </h4>
                <div className="space-y-2">
                  {trackedComplaint.statusHistory.map((log) => (
                    <div
                      key={log.id}
                      className="p-3 bg-white rounded-lg border border-[#E5E7EB] flex items-start justify-between text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#111827]">{log.status}</span>
                          <span className="text-[#6B7280]">by {log.updatedBy}</span>
                        </div>
                        <p className="text-[#111827] mt-1">{log.note}</p>
                      </div>
                      <span className="text-[#6B7280] font-mono shrink-0">
                        {new Date(log.timestamp).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Submit Feedback Form (If Resolved/Closed) */}
              {(trackedComplaint.status === 'Resolved' || trackedComplaint.status === 'Closed') && (
                <div className="pt-4 border-t border-[#E5E7EB]">
                  <h4 className="text-sm font-bold text-[#111827] mb-2 flex items-center gap-1.5">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    <span>Rate Resolution Satisfaction</span>
                  </h4>

                  {feedbackSubmitted ? (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs font-semibold">
                      Thank you! Your feedback has been logged in the system records.
                    </div>
                  ) : (
                    <form onSubmit={handleFeedbackSubmit} className="space-y-3 bg-[#F5F5F7] p-4 rounded-lg border border-[#E5E7EB]">
                      <div>
                        <label className="block text-xs font-semibold text-[#111827] mb-1">
                          Rating (1 - 5 Stars)
                        </label>
                        <div className="flex items-center space-x-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              type="button"
                              key={star}
                              onClick={() => setFeedbackRating(star)}
                              className="p-1 hover:scale-110 transition-transform"
                            >
                              <Star
                                className={`w-6 h-6 ${
                                  star <= feedbackRating
                                    ? 'text-amber-500 fill-amber-500'
                                    : 'text-gray-300'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#111827] mb-1">
                          Comments & Remarks
                        </label>
                        <input
                          type="text"
                          value={feedbackComments}
                          onChange={(e) => setFeedbackComments(e.target.value)}
                          placeholder="Feedback regarding resolution quality..."
                          className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-lg text-xs"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isFeedbackSubmitting}
                        className="px-4 py-2 bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-bold rounded-lg transition-all"
                      >
                        Submit Feedback
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 3: MY COMPLAINTS LIST */}
      {activeSubTab === 'list' && (
        <div className="bg-white rounded-xl border border-[#E5E7EB] shadow-xs overflow-hidden space-y-0">
          <div className="p-4 border-b border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#111827]">My Submitted Complaints</h3>
              <p className="text-xs text-[#6B7280]">Select a stage below to filter complaints by current lifecycle stage.</p>
            </div>
            <span className="text-xs text-[#6B7280]">Total: {complaints.length} tickets</span>
          </div>

          {/* Stage Filter Buttons */}
          <div className="bg-[#F5F5F7] p-3 border-b border-[#E5E7EB] flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold text-[#111827] mr-1">Filter Stage:</span>
            {[
              { id: 'ALL', label: 'All Stages', count: complaints.length },
              { id: 'Open', label: 'Stage 1: Open', count: complaints.filter(c => c.status === 'Open').length },
              { id: 'Assigned', label: 'Stage 2: Assigned', count: complaints.filter(c => c.status === 'Assigned').length },
              { id: 'In Progress', label: 'Stage 3: In Progress', count: complaints.filter(c => c.status === 'In Progress').length },
              { id: 'Resolved', label: 'Stage 4: Resolved', count: complaints.filter(c => c.status === 'Resolved').length },
              { id: 'Closed', label: 'Stage 5: Closed', count: complaints.filter(c => c.status === 'Closed').length },
            ].map((stg) => (
              <button
                key={stg.id}
                type="button"
                onClick={() => setListStageFilter(stg.id)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  listStageFilter === stg.id
                    ? 'bg-[#F97316] text-white border-[#F97316] shadow-xs'
                    : 'bg-white text-[#111827] border-[#E5E7EB] hover:bg-gray-100'
                }`}
              >
                <span>{stg.label}</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                  listStageFilter === stg.id ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'
                }`}>
                  {stg.count}
                </span>
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F5F5F7] text-[11px] font-bold uppercase tracking-wider text-[#6B7280] border-b border-[#E5E7EB]">
                  <th className="py-3 px-4">Ticket ID</th>
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB] text-xs">
                {complaints.filter(c => listStageFilter === 'ALL' || c.status === listStageFilter).length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-[#6B7280]">
                      No complaints currently in <strong className="text-[#111827]">{listStageFilter === 'ALL' ? 'this list' : listStageFilter}</strong>.
                    </td>
                  </tr>
                ) : (
                  complaints
                    .filter(c => listStageFilter === 'ALL' || c.status === listStageFilter)
                    .map((c) => (
                    <tr key={c.id} className="hover:bg-[#F5F5F7]/50 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-[#F97316]">{c.id}</td>
                      <td className="py-3 px-4 font-semibold text-[#111827] max-w-xs truncate">{c.title}</td>
                      <td className="py-3 px-4 text-[#6B7280]">{c.category}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${getPriorityBadge(c.priority)}`}>
                          {c.priority}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(c.status)}`}>
                          {c.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[#6B7280]">{new Date(c.createdAt).toLocaleDateString()}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => {
                            setTrackedComplaint(c);
                            setSearchId(c.id);
                            setActiveSubTab('track');
                          }}
                          className="px-2.5 py-1 bg-white border border-[#E5E7EB] hover:bg-[#F5F5F7] text-[#F97316] font-bold rounded-md transition-all text-[11px] cursor-pointer"
                        >
                          View Stage Details
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: STUDENT PROFILE MANAGER */}
      {activeSubTab === 'profile' && (
        <div className="space-y-6">
          {/* Top Profile Summary Header Card */}
          <div className="bg-gradient-to-r from-orange-500 via-orange-600 to-amber-600 text-white rounded-2xl p-6 shadow-md border border-orange-400/30 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center font-bold text-2xl text-white shadow-inner shrink-0">
                {profileFullName ? profileFullName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'ST'}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-xl font-bold text-white">{profileFullName}</h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white border border-white/30 backdrop-blur-xs">
                    {profileStudentId}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-amber-950">
                    {currentUser.role}
                  </span>
                </div>
                <p className="text-xs text-orange-100 mt-1 flex items-center gap-2 flex-wrap font-mono">
                  <span>@{profileUsername}</span>
                  <span>•</span>
                  <span>{profileEmail}</span>
                  <span>•</span>
                  <span>{profileDepartment}</span>
                </p>
              </div>
            </div>

            {/* Profile Statistics Badges */}
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm p-3 rounded-xl border border-white/20 text-xs text-white shrink-0">
              <div className="text-center px-2">
                <span className="text-lg font-bold block leading-none">{complaints.length}</span>
                <span className="text-[10px] text-orange-100">Total Tickets</span>
              </div>
              <div className="w-px h-8 bg-white/20"></div>
              <div className="text-center px-2">
                <span className="text-lg font-bold block leading-none text-emerald-200">
                  {complaints.filter(c => c.status === 'Resolved' || c.status === 'Closed').length}
                </span>
                <span className="text-[10px] text-orange-100">Resolved</span>
              </div>
              <div className="w-px h-8 bg-white/20"></div>
              <div className="text-center px-2">
                <span className="text-lg font-bold block leading-none text-amber-200">
                  {complaints.filter(c => c.status !== 'Resolved' && c.status !== 'Closed').length}
                </span>
                <span className="text-[10px] text-orange-100">In Progress</span>
              </div>
            </div>
          </div>

          {/* Toast Notification on Save Success */}
          {profileSaveSuccess && (
            <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl text-xs text-emerald-900 flex items-center justify-between shadow-xs animate-fade-in">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <span className="font-bold text-emerald-950 block">Profile Changes Saved Successfully!</span>
                  <span>Your updated profile details are active. Future complaint tickets will automatically reflect your updated name & email.</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setProfileSaveSuccess(false)}
                className="text-emerald-700 hover:text-emerald-950 font-bold ml-4 text-sm"
              >
                ✕
              </button>
            </div>
          )}

          {/* Profile Editor Form */}
          <form onSubmit={handleSaveProfile} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Card 1: Personal Credentials */}
              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-xs space-y-4">
                <div className="flex items-center space-x-2 border-b border-[#E5E7EB] pb-3">
                  <UserCheck className="w-4 h-4 text-[#F97316]" />
                  <h4 className="text-sm font-bold text-[#111827]">Personal Credentials & Contact Information</h4>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-[#111827] uppercase tracking-wider mb-1">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={profileFullName}
                      onChange={(e) => setProfileFullName(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-lg text-sm text-[#111827] font-semibold focus:outline-hidden focus:ring-2 focus:ring-[#F97316] focus:bg-white transition-all"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#111827] uppercase tracking-wider mb-1">
                      System Username
                    </label>
                    <input
                      type="text"
                      value={profileUsername}
                      onChange={(e) => setProfileUsername(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-lg text-sm text-[#111827] font-mono focus:outline-hidden focus:ring-2 focus:ring-[#F97316] focus:bg-white transition-all"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#111827] uppercase tracking-wider mb-1">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                      <input
                        type="email"
                        value={profileEmail}
                        onChange={(e) => setProfileEmail(e.target.value)}
                        required
                        className="w-full pl-9 pr-3.5 py-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-lg text-sm text-[#111827] focus:outline-hidden focus:ring-2 focus:ring-[#F97316] focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-[#111827] uppercase tracking-wider mb-1">
                      Contact Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                      <input
                        type="tel"
                        value={profilePhone}
                        onChange={(e) => setProfilePhone(e.target.value)}
                        placeholder="+1 (555) 000-0000"
                        className="w-full pl-9 pr-3.5 py-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-lg text-sm text-[#111827] focus:outline-hidden focus:ring-2 focus:ring-[#F97316] focus:bg-white transition-all"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 2: Academic & Campus Details */}
              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-xs space-y-4">
                <div className="flex items-center space-x-2 border-b border-[#E5E7EB] pb-3">
                  <GraduationCap className="w-4 h-4 text-[#F97316]" />
                  <h4 className="text-sm font-bold text-[#111827]">Academic & Campus Details</h4>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-[#111827] uppercase tracking-wider mb-1">
                      Student Registration ID / Roll No.
                    </label>
                    <input
                      type="text"
                      value={profileStudentId}
                      onChange={(e) => setProfileStudentId(e.target.value)}
                      placeholder="STU-2026-XXXX"
                      className="w-full px-3.5 py-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-lg text-sm text-[#111827] font-mono focus:outline-hidden focus:ring-2 focus:ring-[#F97316] focus:bg-white transition-all"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#111827] uppercase tracking-wider mb-1">
                      Department / Major
                    </label>
                    <div className="relative">
                      <Building className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        value={profileDepartment}
                        onChange={(e) => setProfileDepartment(e.target.value)}
                        placeholder="e.g. Computer Science & Engineering"
                        className="w-full pl-9 pr-3.5 py-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-lg text-sm text-[#111827] focus:outline-hidden focus:ring-2 focus:ring-[#F97316] focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-[#111827] uppercase tracking-wider mb-1">
                      Academic Year & Semester
                    </label>
                    <input
                      type="text"
                      value={profileAcademicYear}
                      onChange={(e) => setProfileAcademicYear(e.target.value)}
                      placeholder="e.g. 3rd Year - Semester 6"
                      className="w-full px-3.5 py-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-lg text-sm text-[#111827] focus:outline-hidden focus:ring-2 focus:ring-[#F97316] focus:bg-white transition-all"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#111827] uppercase tracking-wider mb-1">
                      Student Bio / Campus Address / Notes
                    </label>
                    <textarea
                      value={profileBio}
                      onChange={(e) => setProfileBio(e.target.value)}
                      rows={2}
                      placeholder="Additional notes, residence address, or contact preferences..."
                      className="w-full px-3.5 py-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-lg text-sm text-[#111827] focus:outline-hidden focus:ring-2 focus:ring-[#F97316] focus:bg-white transition-all"
                    />
                  </div>
                </div>
              </div>

            </div>

            {/* Card 3: Notification Preferences */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-xs space-y-4">
              <div className="flex items-center space-x-2 border-b border-[#E5E7EB] pb-3">
                <Bell className="w-4 h-4 text-[#F97316]" />
                <h4 className="text-sm font-bold text-[#111827]">Notification & SLA Escalation Preferences</h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <label className="flex items-start space-x-3 p-3 bg-[#F5F5F7] rounded-xl border border-[#E5E7EB] cursor-pointer hover:bg-gray-100 transition-colors">
                  <input
                    type="checkbox"
                    checked={profileNotifyEmail}
                    onChange={(e) => setProfileNotifyEmail(e.target.checked)}
                    className="mt-0.5 w-4 h-4 text-[#F97316] rounded border-gray-300 focus:ring-[#F97316]"
                  />
                  <div>
                    <span className="font-bold text-[#111827] block">Instant Email Status Updates</span>
                    <span className="text-[#6B7280]">Receive immediate email notifications when support staff update complaint stage or post resolution notes.</span>
                  </div>
                </label>

                <label className="flex items-start space-x-3 p-3 bg-[#F5F5F7] rounded-xl border border-[#E5E7EB] cursor-pointer hover:bg-gray-100 transition-colors">
                  <input
                    type="checkbox"
                    checked={profileNotifySms}
                    onChange={(e) => setProfileNotifySms(e.target.checked)}
                    className="mt-0.5 w-4 h-4 text-[#F97316] rounded border-gray-300 focus:ring-[#F97316]"
                  />
                  <div>
                    <span className="font-bold text-[#111827] block">SMS SLA Escalation Alerts</span>
                    <span className="text-[#6B7280]">Receive SMS alert if a critical or high-priority ticket approaches SLA resolution deadline.</span>
                  </div>
                </label>
              </div>
            </div>

            {/* Submit Action Bar */}
            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setProfileFullName(currentUser.fullName);
                  setProfileUsername(currentUser.username);
                  setProfileEmail(currentUser.email);
                  setProfilePhone(currentUser.phone || '');
                  setProfileDepartment(currentUser.department || '');
                  setProfileStudentId(currentUser.studentId || '');
                  setProfileAcademicYear(currentUser.academicYear || '');
                  setProfileBio(currentUser.bio || '');
                }}
                className="px-4 py-2.5 bg-white border border-[#E5E7EB] hover:bg-[#F5F5F7] text-[#111827] font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Reset Form
              </button>
              <button
                type="submit"
                disabled={isProfileSaving || !profileFullName.trim() || !profileEmail.trim()}
                className="px-6 py-2.5 bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center space-x-2 disabled:opacity-50 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{isProfileSaving ? 'Saving Profile...' : 'Save Profile Changes'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
