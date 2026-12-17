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
import {
  getTotalClients,
  getActiveApplications,
  getPendingDocuments,
  getApprovedThisMonth,
  getRejectedApplications,
  getCriticalTasks,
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
  const pendingDocs = getPendingDocuments();
  const approvedThisMonth = getApprovedThisMonth();
  const rejectedApplications = getRejectedApplications();
  const criticalTasks = getCriticalTasks();

  const monthlyTrend = getMonthlyTrend();
  const countryDistribution = getCountryDistribution();
  const pipelineStages = getPipelineByStage();
  const upcomingDeadlines = getUpcomingDeadlines();
  const teamWorkload = getTeamWorkload();
  const recentActivities = getRecentActivities();

  return (
    <div className="max-w-[1280px] mx-auto space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-600 mt-1">
          Overview of agency operations and key metrics
        </p>
      </div>

      {/* KPI Cards - 3x2 Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          title="Total Clients"
          value={totalClients.toLocaleString()}
          icon={Users}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
        />
        <StatCard
          title="Active Applications"
          value={activeApplications}
          icon={FileText}
          iconBg="bg-purple-50"
          iconColor="text-purple-600"
        />
        <StatCard
          title="Pending Documents"
          value={pendingDocs}
          icon={Clock}
          iconBg="bg-yellow-50"
          iconColor="text-yellow-600"
        />
        <StatCard
          title="Approved (30d)"
          value={approvedThisMonth}
          icon={CheckCircle}
          iconBg="bg-green-50"
          iconColor="text-green-600"
        />
        <StatCard
          title="Rejected"
          value={rejectedApplications}
          icon={AlertCircle}
          iconBg="bg-red-50"
          iconColor="text-red-600"
        />
        <StatCard
          title="Critical Tasks"
          value={criticalTasks}
          icon={TrendingUp}
          iconBg="bg-orange-50"
          iconColor="text-orange-600"
        />
      </div>

      {/* Charts & Visualizations - 2 Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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

