"use client";

import {
  Users,
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  UserPlus,
  FilePlus,
} from "lucide-react";
import { StatCard } from "@/components/shared/StatCard";
import { MonthlyTrendChart } from "@/components/dashboard/MonthlyTrendChart";
import { CountryDistribution } from "@/components/dashboard/CountryDistribution";
import { PipelineStages } from "@/components/dashboard/PipelineStages";
import { UpcomingDeadlines } from "@/components/dashboard/UpcomingDeadlines";
import { TeamWorkload } from "@/components/dashboard/TeamWorkload";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import {
  getTotalClients,
  getActiveApplications,
  getSuccessRate,
  getRejectedApplications,
  getApprovedThisMonth,
  getOverdueTasks,
  getMonthlyTrend,
  getCountryDistribution,
  getPipelineByStage,
  getUpcomingDeadlines,
  getTeamWorkload,
  getRecentActivities,
} from "@/lib/dashboard-data";

export default function OwnerDashboard() {
  // Fetch all data
  const totalClients = getTotalClients();
  const activeApplications = getActiveApplications();
  const successRate = getSuccessRate();
  const rejectedApplications = getRejectedApplications();
  const approvedThisMonth = getApprovedThisMonth();
  const overdueTasks = getOverdueTasks();

  const monthlyTrend = getMonthlyTrend();
  const countryDistribution = getCountryDistribution();
  const pipelineStages = getPipelineByStage();
  const upcomingDeadlines = getUpcomingDeadlines();
  const teamWorkload = getTeamWorkload();
  const recentActivities = getRecentActivities();

  return (
    <div className="max-w-[1280px] mx-auto space-y-5 md:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 md:gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-[#111827] leading-tight" style={{ fontFamily: 'var(--font-display)' }}>
            Meridian Global Mobility — Operations Overview
          </h1>
          <p className="text-xs md:text-sm text-[#6B7280] mt-1">
            Real-time visibility across visa processing, client relationships, and team performance
          </p>
        </div>
        
        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => window.location.href = '/clients'}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-[#E5E7EB] text-[#374151] rounded-lg hover:bg-[#F9FAFB] transition-colors text-sm font-medium"
          >
            <UserPlus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Client</span>
          </button>
          <button
            onClick={() => window.location.href = '/applications'}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#2563EB] text-white rounded-lg hover:bg-[#1D4ED8] transition-colors text-sm font-medium"
          >
            <FilePlus className="w-4 h-4" />
            <span className="hidden sm:inline">New Visa Application</span>
          </button>
        </div>
      </div>

      {/* KPI Cards - 3x2 Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
        <StatCard
          title="Total Clients"
          value={totalClients.toLocaleString()}
          icon={Users}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
        />
        <StatCard
          title="Active Applications"
          value={activeApplications.toString()}
          icon={FileText}
          iconBg="bg-purple-50"
          iconColor="text-purple-600"
        />
        <StatCard
          title="Success Rate"
          value={successRate}
          icon={TrendingUp}
          iconBg="bg-green-50"
          iconColor="text-green-600"
        />
        <StatCard
          title="Rejected Applications"
          value={rejectedApplications.toString()}
          icon={AlertCircle}
          iconBg="bg-red-50"
          iconColor="text-red-600"
        />
        <StatCard
          title="Approved (Last 30 Days)"
          value={approvedThisMonth.toString()}
          icon={CheckCircle}
          iconBg="bg-green-50"
          iconColor="text-green-600"
        />
        <StatCard
          title="Overdue Tasks"
          value={overdueTasks.toString()}
          icon={Clock}
          iconBg="bg-orange-50"
          iconColor="text-orange-600"
        />
      </div>

      {/* Charts & Visualizations - 2 Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Monthly Trend */}
        <MonthlyTrendChart data={monthlyTrend} />

        {/* Country Distribution */}
        <CountryDistribution data={countryDistribution} />

        {/* Pipeline Stages */}
        <PipelineStages data={pipelineStages} />

        {/* Upcoming Deadlines */}
        <UpcomingDeadlines deadlines={upcomingDeadlines} />

        {/* Team Workload */}
        <TeamWorkload members={teamWorkload} />

        {/* Recent Activity */}
        <RecentActivity activities={recentActivities} />
      </div>
    </div>
  );
}

