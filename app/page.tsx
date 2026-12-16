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
    <div className="p-6 max-w-[1440px] mx-auto space-y-6">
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
          change={{ value: "+12.5%", trend: "up" }}
          icon={Users}
          iconBg="bg-blue-50"
        />
        <StatCard
          title="Active Applications"
          value={activeApplications}
          change={{ value: "+8.2%", trend: "up" }}
          icon={FileText}
          iconBg="bg-purple-50"
        />
        <StatCard
          title="Pending Documents"
          value={pendingDocs}
          change={{ value: "-5.1%", trend: "down" }}
          icon={Clock}
          iconBg="bg-yellow-50"
        />
        <StatCard
          title="Approved (30d)"
          value={approvedThisMonth}
          change={{ value: "+18.3%", trend: "up" }}
          icon={CheckCircle}
          iconBg="bg-green-50"
        />
        <StatCard
          title="Rejected"
          value={rejectedApplications}
          change={{ value: "-2.4%", trend: "down" }}
          icon={AlertCircle}
          iconBg="bg-red-50"
        />
        <StatCard
          title="Critical Tasks"
          value={criticalTasks}
          change={{ value: "+3.1%", trend: "neutral" }}
          icon={TrendingUp}
          iconBg="bg-orange-50"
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

