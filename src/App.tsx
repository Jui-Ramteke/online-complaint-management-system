import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { UserPortal } from './components/UserPortal';
import { AdminDesk } from './components/AdminDesk';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { Complaint, User, Feedback, Category, Priority, Status } from './types';

export default function App() {
  const defaultStudentUser: User = {
    userId: 'USR-101',
    username: 'std_jui_2026',
    fullName: 'Jui',
    email: 'jui@student.edu',
    role: 'STUDENT',
    phone: '+1 (555) 234-5678',
    department: 'Computer Science & Engineering',
    studentId: 'STU-2026-8891',
    academicYear: '3rd Year - Semester 6',
    bio: 'Passionate computer science student & campus hostel resident.',
    notifyEmail: true,
    notifySms: true,
  };

  // Current logged in user state - persisted in localStorage
  const [currentUser, setCurrentUser] = useState<User>(() => {
    try {
      const saved = localStorage.getItem('ocms_student_profile');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (err) {
      console.error('Error reading student profile from localStorage:', err);
    }
    return defaultStudentUser;
  });

  const handleUpdateProfile = (updatedUser: User) => {
    setCurrentUser(updatedUser);
    if (updatedUser.role === 'STUDENT') {
      try {
        localStorage.setItem('ocms_student_profile', JSON.stringify(updatedUser));
      } catch (err) {
        console.error('Error saving student profile to localStorage:', err);
      }
    }
  };

  // Active View Tab
  const [activeTab, setActiveTab] = useState<'user' | 'admin' | 'analytics'>('user');

  // Complaints State
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch Complaints
  const fetchComplaints = async () => {
    try {
      const res = await fetch('/api/complaints');
      if (res.ok) {
        const data = await res.json();
        setComplaints(data);
      }
    } catch (err) {
      console.error('Fetch complaints error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch Feedback
  const fetchFeedback = async () => {
    try {
      const res = await fetch('/api/feedback');
      if (res.ok) {
        const data = await res.json();
        setFeedbacks(data);
      }
    } catch (err) {
      console.error('Fetch feedback error:', err);
    }
  };

  useEffect(() => {
    fetchComplaints();
    fetchFeedback();
  }, []);

  // Role Switcher Handler
  const handleUserSwitch = (role: 'STUDENT' | 'ADMIN') => {
    if (role === 'STUDENT') {
      try {
        const saved = localStorage.getItem('ocms_student_profile');
        if (saved) {
          setCurrentUser(JSON.parse(saved));
        } else {
          setCurrentUser(defaultStudentUser);
        }
      } catch (err) {
        setCurrentUser(defaultStudentUser);
      }
      setActiveTab('user');
    } else {
      setCurrentUser({
        userId: 'USR-102',
        username: 'admin_central',
        fullName: 'Admin Central Desk',
        email: 'admin@university.edu',
        role: 'ADMIN',
      });
      setActiveTab('admin');
    }
  };

  // Submit Complaint
  const handleSubmitComplaint = async (data: {
    title: string;
    description: string;
    category: Category;
    priority: Priority;
    createdBy: string;
    userEmail: string;
  }): Promise<Complaint> => {
    const res = await fetch('/api/complaints', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const newComplaint = await res.json();
    await fetchComplaints();
    return newComplaint;
  };

  // Update Complaint Status & Details
  const handleUpdateComplaint = async (
    id: string,
    data: {
      status?: Status;
      priority?: Priority;
      assignedTo?: string;
      resolutionNote?: string;
      updatedBy: string;
      note?: string;
    }
  ) => {
    await fetch(`/api/complaints/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    await fetchComplaints();
  };

  // Submit Feedback
  const handleSubmitFeedback = async (
    complaintId: string,
    rating: number,
    comments: string
  ) => {
    await fetch(`/api/complaints/${complaintId}/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating, comments }),
    });
    await fetchFeedback();
    await fetchComplaints();
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#111827] flex flex-col font-sans selection:bg-[#F97316]/20">
      {/* Top Navigation Header */}
      <Header
        currentUser={currentUser}
        onUserSwitch={handleUserSwitch}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main App Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-24 text-center space-y-3">
            <div className="w-8 h-8 border-4 border-[#F97316] border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs text-[#6B7280]">Initializing Online Complaint System Engine...</p>
          </div>
        ) : (
          <>
            {activeTab === 'user' && (
              <UserPortal
                currentUser={currentUser}
                complaints={complaints}
                onSubmitComplaint={handleSubmitComplaint}
                onSubmitFeedback={handleSubmitFeedback}
                onTrackComplaint={() => {}}
                onUpdateProfile={handleUpdateProfile}
              />
            )}

            {activeTab === 'admin' && (
              <AdminDesk
                currentUser={currentUser}
                complaints={complaints}
                onUpdateComplaint={handleUpdateComplaint}
              />
            )}

            {activeTab === 'analytics' && (
              <AnalyticsDashboard
                complaints={complaints}
                feedbacks={feedbacks}
              />
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-[#E5E7EB] py-6 text-center text-xs text-[#6B7280]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            <span className="font-bold text-[#111827]">Online Complaint Management System</span>
          </div>
          <div className="flex items-center space-x-4">
            <span>Status: <strong className="text-emerald-600">Database Synced</strong></span>
            <span>SLA Monitoring Active</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
