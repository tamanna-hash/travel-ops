import { User } from "lucide-react";

interface TeamMember {
  id: string;
  name: string;
  role: string;
  activeApplications: number;
  tasksCompleted: number;
  avatar?: string;
}

interface TeamWorkloadProps {
  members: TeamMember[];
}

export function TeamWorkload({ members }: TeamWorkloadProps) {
  const maxApplications = Math.max(...members.map((m) => m.activeApplications));

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Team Workload</h3>
      <div className="space-y-4">
        {members.length === 0 ? (
          <p className="text-sm text-gray-500 py-4 text-center">No team members</p>
        ) : (
          members.map((member) => (
            <div key={member.id} className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  {member.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={member.avatar} alt={member.name} className="w-8 h-8 rounded-full" />
                  ) : (
                    <User className="h-4 w-4 text-blue-600" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{member.name}</p>
                  <p className="text-xs text-gray-500">{member.role}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">{member.activeApplications}</p>
                  <p className="text-xs text-gray-500">active</p>
                </div>
              </div>
              <div className="flex items-center gap-2 ml-11">
                <div className="flex-1 bg-gray-100 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full bg-blue-500"
                    style={{
                      width: `${maxApplications > 0 ? (member.activeApplications / maxApplications) * 100 : 0}%`,
                    }}
                  />
                </div>
                <span className="text-xs text-gray-500 whitespace-nowrap">{member.tasksCompleted} done</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
