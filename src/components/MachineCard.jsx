import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export default function MachineCard({ machine }) {
  // Simple icon fallback - returns the first letter of the machine type
  const Icon = ({ className }) => (
    <span className={`${className} inline-flex items-center justify-center rounded-full bg-gray-200 text-gray-700 text-xs`}>
      {machine.type.charAt(0).toUpperCase()}
    </span>
  );

  const statusStyles = {
    Running: "bg-green-100 text-green-800 border-green-200",
    Idle: "bg-yellow-100 text-yellow-800 border-yellow-200",
    Maintenance: "bg-red-100 text-red-800 border-red-200",
  };

  return (
    <Card className="p-4 shadow-sm hover:shadow-lg transition-shadow rounded-lg border bg-white hover:scale-[1.02] transition-transform">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">{machine.id}</span>
            <span className={cn(
              "px-2 py-0.5 rounded-full text-xs border",
              statusStyles[machine.status] || "bg-gray-100 text-gray-800 border-gray-200"
            )}>
              {machine.status}
            </span>
          </div>
          <h3 className="text-lg font-semibold leading-tight">{machine.name}</h3>
          <div className="flex items-center gap-3 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <Icon className="h-4 w-4" />
              <span>{machine.type}</span>
            </div>
            <span className="h-1 w-1 rounded-full bg-gray-300" />
            <span>Row {machine.row}</span>
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">Utilization</span>
          <span className="font-medium">{machine.utilization}%</span>
        </div>
        <Progress value={machine.utilization} className="h-2" />
      </div>

      <div className="mt-3 text-xs text-gray-500">Last maintenance: {machine.lastMaintenance}</div>
    </Card>
  );
}