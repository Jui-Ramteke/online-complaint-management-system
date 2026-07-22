import React from 'react';
import { 
  ShieldCheck, 
  UserCheck, 
  Activity
} from 'lucide-react';
import { User } from '../types';

interface HeaderProps {
  currentUser: User;
  onUserSwitch: (role: 'STUDENT' | 'ADMIN') => void;
  activeTab: 'user' | 'admin' | 'analytics';
  setActiveTab: (tab: 'user' | 'admin' | 'analytics') => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onUserSwitch,
  activeTab,
  setActiveTab
}) => {
  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-[#E5E7EB] sticky top-0 z-40 shadow-xs">
      {/* Top Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        
        {/* Brand & System Title */}
        <div className="flex items-center space-x-3.5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#F97316] to-[#EA580C] text-white flex items-center justify-center font-bold text-xl shadow-md shadow-orange-500/20 ring-2 ring-orange-500/10">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-[#111827] tracking-tight leading-tight">
                Online Complaint Management System
              </h1>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-50 text-[#F97316] border border-orange-200/80">
                v1.0 Engine
              </span>
            </div>
            <p className="text-xs text-[#6B7280] font-medium mt-0.5">
              Centralized Grievance Escalation & Workflow Console
            </p>
          </div>
        </div>

        {/* Global Controls & Switches */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          
          {/* User Role Selector */}
          <div className="flex items-center bg-[#F5F5F7] rounded-xl p-1 border border-[#E5E7EB]">
            <button
              onClick={() => onUserSwitch('STUDENT')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                currentUser.role === 'STUDENT'
                  ? 'bg-white text-[#F97316] shadow-xs ring-1 ring-black/5'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Student Portal</span>
            </button>
            <button
              onClick={() => onUserSwitch('ADMIN')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                currentUser.role === 'ADMIN'
                  ? 'bg-white text-[#F97316] shadow-xs ring-1 ring-black/5'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Desk</span>
            </button>
          </div>
        </div>

      </div>

      {/* Navigation Tabs Bar */}
      <div className="border-t border-[#E5E7EB] bg-white/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex overflow-x-auto no-scrollbar space-x-2 py-1.5 text-sm font-medium">
          
          <button
            onClick={() => setActiveTab('user')}
            className={`flex items-center space-x-2 py-2 px-3.5 rounded-lg transition-all whitespace-nowrap cursor-pointer text-xs font-bold ${
              activeTab === 'user'
                ? 'bg-[#F97316] text-white shadow-sm shadow-orange-500/20'
                : 'text-[#6B7280] hover:text-[#111827] hover:bg-[#F5F5F7]'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Student Portal</span>
          </button>

          <button
            onClick={() => setActiveTab('admin')}
            className={`flex items-center space-x-2 py-2 px-3.5 rounded-lg transition-all whitespace-nowrap cursor-pointer text-xs font-bold ${
              activeTab === 'admin'
                ? 'bg-[#F97316] text-white shadow-sm shadow-orange-500/20'
                : 'text-[#6B7280] hover:text-[#111827] hover:bg-[#F5F5F7]'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Admin Workflow Desk</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center space-x-2 py-2 px-3.5 rounded-lg transition-all whitespace-nowrap cursor-pointer text-xs font-bold ${
              activeTab === 'analytics'
                ? 'bg-[#F97316] text-white shadow-sm shadow-orange-500/20'
                : 'text-[#6B7280] hover:text-[#111827] hover:bg-[#F5F5F7]'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>SLA & Metrics</span>
          </button>

        </div>
      </div>
    </header>
  );
};
