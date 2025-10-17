import { Card } from "@/components/ui/card";
import { ClipboardList, Clock, CheckCircle, ListOrdered } from "lucide-react";

interface DashboardStatsProps {
  stats: {
    total: number;
    open: number;
    new: number;
    done: number;
    cancelled: number;
  };
}

export const DashboardStats = ({ stats }: DashboardStatsProps) => {
  const statCards = [
    {
      label: "Open Orders",
      value: stats.open,
      icon: ClipboardList,
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
    {
      label: "New Orders",
      value: stats.new,
      icon: Clock,
      color: "text-destructive",
      bgColor: "bg-destructive/10",
    },
    {
      label: "Completed",
      value: stats.done,
      icon: CheckCircle,
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      label: "Total Orders",
      value: stats.total,
      icon: ListOrdered,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {statCards.map((stat) => (
        <Card key={stat.label} className="p-6">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-lg ${stat.bgColor}`}>
              <stat.icon className={`h-6 w-6 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              <p className="text-2xl font-bold">{stat.value}</p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};
