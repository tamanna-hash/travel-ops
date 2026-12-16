import { Calendar, Clock } from "lucide-react";
import { format } from "date-fns";

interface Deadline {
  id: string;
  clientName: string;
  country: string;
  dueDate: Date;
  daysRemaining: number;
  priority: "high" | "medium" | "low";
}

interface UpcomingDeadlinesProps {
  deadlines: Deadline[];
}

export function UpcomingDeadlines({ deadlines }: UpcomingDeadlinesProps) {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "text-red-600 bg-red-50";
      case "medium":
        return "text-yellow-600 bg-yellow-50";
      case "low":
        return "text-blue-600 bg-blue-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Upcoming Deadlines</h3>
      <div className="space-y-4">
        {deadlines.length === 0 ? (
          <p className="text-sm text-gray-500 py-4 text-center">No upcoming deadlines</p>
        ) : (
          deadlines.map((deadline) => (
            <div
              key={deadline.id}
              className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 hover:border-blue-200 hover:bg-blue-50/50 transition-colors"
            >
              <div className="mt-0.5">
                <Calendar className="h-5 w-5 text-gray-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{deadline.clientName}</p>
                <p className="text-xs text-gray-500 mt-0.5">{deadline.country}</p>
                <div className="flex items-center gap-2 mt-2">
                  <Clock className="h-3.5 w-3.5 text-gray-400" />
                  <span className="text-xs text-gray-600">{format(deadline.dueDate, "MMM d, yyyy")}</span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className={`text-xs font-medium px-2 py-1 rounded ${getPriorityColor(deadline.priority)}`}>
                  {deadline.priority}
                </span>
                <span className="text-xs text-gray-500 whitespace-nowrap">{deadline.daysRemaining}d left</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
