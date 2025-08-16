import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { ProductivityData } from "@shared/schema";

export function ProductivityChart() {
  const [activeTab, setActiveTab] = useState("week");

  const { data: productivityData, isLoading } = useQuery<ProductivityData[]>({
    queryKey: ["/api/productivity-data"],
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Team Productivity Trends</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const chartData = productivityData?.map((item, index) => ({
    name: item.period,
    productivity: item.productivity,
    color: ["#10B981", "#3B82F6", "#F59E0B", "#8B5CF6"][index % 4]
  })) || [];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>Team Productivity Trends</CardTitle>
        <div className="flex space-x-1">
          {["week", "month", "quarter"].map((tab) => (
            <Button
              key={tab}
              variant={activeTab === tab ? "default" : "ghost"}
              size="sm"
              className={cn(
                "px-2 py-1 text-xs",
                activeTab === tab 
                  ? "bg-primary/10 text-primary hover:bg-primary/20" 
                  : "text-gray-500 hover:text-gray-700"
              )}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis 
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip 
                formatter={(value: number) => [`${value}%`, "Productivity"]}
                labelStyle={{ color: "#374151" }}
              />
              <Bar 
                dataKey="productivity" 
                radius={[4, 4, 0, 0]}
                fill={(entry: any) => entry?.color || "#3B82F6"}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
