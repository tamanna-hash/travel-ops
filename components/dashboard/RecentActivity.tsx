import { FileText, CheckCircle, Clock, AlertCircle, User as UserIcon } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Activity {
  id: string;
  type: "status_change" | "document_uploaded" | "task_completed" | "officer_assigned";
  clientName: string;
  description: string;
  timestamp: Date;
  actorName: string;
}

interface RecentActivityProps {
  activities: Activity[];
}

export function RecentActivity({ activities }: RecentActivityProps) {
  const getIcon = (type: Activity["type"]) => {
    switch (type) {
      case "status_change":
        return <AlertCircle className="h-4 w-4 text-blue-600" />;
      case "document_uploaded":
        return <FileText className="h-4 w-4 text-green-600" />;
      case "task_completed":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "officer_assigned":
        return <UserIcon className="h-4 w-4 text-purple-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getIconBg = (type: Activity["type"]) => {
    switch (type) {
      case "status_change":
        return "bg-blue-50";
      case "document_uploaded":
        return "bg-green-50";
      case "task_completed":
        return "bg-green-50";
      case "officer_assigned":
        return "bg-purple-50";
      default:
        return "bg-gray-50";
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Recent Activity</h3>
      <div className="space-y-4">
        {activities.length === 0 ? (
          <p className="text-sm text-gray-500 py-4 text-center">No recent activity</p>
        ) : (
          activities.map((activity) => (
            <div key={activity.id} className="flex items-start gap-3">
              <div className={`${getIconBg(activity.type)} rounded-full p-2 mt-0.5`}>{getIcon(activity.type)}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900">
                  <span className="font-medium">{activity.clientName}</span>
                  <span className="text-gray-600"> • {activity.description}</span>
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-gray-500">{activity.actorName}</span>
                  <span className="text-xs text-gray-400">•</span>
                  <span className="text-xs text-gray-500">{formatDistanceToNow(activity.timestamp, { addSuffix: true })}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
