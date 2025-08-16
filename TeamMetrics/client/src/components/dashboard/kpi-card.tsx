import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown, DollarSign, Users, Clock, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

interface KPICardProps {
  title: string;
  value: string;
  change: string;
  changeType: "positive" | "negative";
  icon: "dollar-sign" | "users" | "clock" | "chart-line";
  comparison: string;
  comparisonLabel: string;
}

const iconMap = {
  "dollar-sign": DollarSign,
  "users": Users,
  "clock": Clock,
  "chart-line": BarChart3,
};

const iconColorMap = {
  "dollar-sign": "bg-green-100 text-green-600",
  "users": "bg-blue-100 text-blue-600",
  "clock": "bg-amber-100 text-amber-600",
  "chart-line": "bg-purple-100 text-purple-600",
};

export function KPICard({ title, value, change, changeType, icon, comparison, comparisonLabel }: KPICardProps) {
  const Icon = iconMap[icon];
  const iconColors = iconColorMap[icon];

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className={cn("w-8 h-8 rounded-full flex items-center justify-center", iconColors)}>
              <Icon className="h-4 w-4" />
            </div>
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
              <dd className="flex items-baseline">
                <div className="text-2xl font-semibold text-gray-900">{value}</div>
                <div className={cn(
                  "ml-2 flex items-baseline text-sm font-semibold",
                  changeType === "positive" ? "text-green-600" : "text-red-600"
                )}>
                  {changeType === "positive" ? (
                    <TrendingUp className="h-3 w-3 mr-1" />
                  ) : (
                    <TrendingDown className="h-3 w-3 mr-1" />
                  )}
                  <span>{change}</span>
                </div>
              </dd>
            </dl>
          </div>
        </div>
      </CardContent>
      <div className="bg-gray-50 px-5 py-3">
        <div className="text-sm">
          <span className="text-gray-500">{comparisonLabel}</span>
          <span className="font-medium text-gray-900 ml-1">{comparison}</span>
        </div>
      </div>
    </Card>
  );
}
