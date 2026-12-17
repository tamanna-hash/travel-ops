import {
  Users,
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
} from "lucide-react";
import { StatCard } from "@/components/shared/StatCard";
import { MonthlyTrendChart } from "@/components/dashboard/MonthlyTrendChart";
import { CountryDistribution } from "@/components/dashboard/CountryDistribution";
import { PipelineStages } from "@/components/dashboard/PipelineStages";
import { UpcomingDeadlines } from "@/components/dashboard/UpcomingDeadlines";
import { TeamWorkload } from "@/components/dashboard/TeamWorkload";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { DashboardActions } from "@/components/dashboard/DashboardActions";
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

// Server Component — data is fetched once on the server, no hydration mismatch
export default function OwnerDashboard() {
  const totalClients       = getTotalClients();
  const activeApplications = getActiveApplications();
  const successRate        = getSuccessRate();
  const rejectedApps       = getRejectedApplications();
  const approvedThisMonth  = getApprovedThisMonth();
  const overdueTasks       = getOverdueTasks();

  const monthlyTrend       = getMonthlyTrend();
  const countryDist        = getCountryDistribution();
  const pipelineStages     = getPipelineByStage();
  const upcomingDeadlines  = getUpcomingDeadlines();
  const teamWorkload       = getTeamWorkload();
  const recentActivities   = getRecentActivities();

  return (
    <div className="max-w-[1280px] mx-auto space-y-5 md:space-y-6">

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-[#111827] leading-tight">
            Meridian Global Mobility — Operations Overview
          </h1>
          <p className="text-xs md:text-sm text-[#6B7280] mt-1">
            Real-time visibility across visa processing, client relationships, and team performance
          </p>
        </div>
        {/* Client Component — only the two nav buttons need interactivity */}
        <DashboardActions />
      </div>

      {/* KPI Cards — 3×2 grid */}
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
          value={rejectedApps.toString()}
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

      {/* Charts — 2-column grid on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <MonthlyTrendChart data={monthlyTrend} />
        <CountryDistribution data={countryDist} />
        <PipelineStages data={pipelineStages} />
        <UpcomingDeadlines deadlines={upcomingDeadlines} />
        <TeamWorkload members={teamWorkload} />
        <RecentActivity activities={recentActivities} />
      </div>

    </div>
  );
}
