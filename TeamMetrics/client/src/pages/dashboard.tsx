import { useState } from "react";
import { Sidebar } from "@/components/ui/sidebar";
import { KPICard } from "@/components/dashboard/kpi-card";
import { SalesChart } from "@/components/dashboard/sales-chart";
import { ProductivityChart } from "@/components/dashboard/productivity-chart";
import { TeamTable } from "@/components/dashboard/team-table";
import { PerformanceBreakdown } from "@/components/dashboard/performance-breakdown";
import { CustomizationModal } from "@/components/dashboard/customization-modal";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { Download, Edit, Menu } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Metrics } from "@shared/schema";

export default function Dashboard() {
  const [dateRange, setDateRange] = useState("7");
  const [isCustomizationOpen, setIsCustomizationOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { toast } = useToast();

  const { data: metrics, isLoading: metricsLoading } = useQuery<Metrics>({
    queryKey: ["/api/metrics"],
  });

  const handleExport = () => {
    toast({
      title: "Export Started",
      description: "Your dashboard report is being generated and will be downloaded shortly.",
    });
  };

  const handleCustomize = () => {
    setIsCustomizationOpen(true);
  };

  if (metricsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <span className="text-lg font-medium">Loading dashboard data...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      <div className="flex-1 overflow-auto focus:outline-none">
        {/* Top Bar */}
        <div className="bg-white border-b border-gray-200 px-4 py-4 sm:px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Button
                variant="ghost"
                size="sm"
                className="md:hidden -ml-0.5 -mt-0.5"
                onClick={() => setIsSidebarOpen(true)}
              >
                <Menu className="h-6 w-6" />
              </Button>
              <div className="ml-4 md:ml-0">
                <h1 className="text-2xl font-semibold text-gray-900">Performance Dashboard</h1>
                <p className="text-sm text-gray-500">Monitor and analyze your team's performance metrics</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="30">Last 30 days</SelectItem>
                  <SelectItem value="90">Last 90 days</SelectItem>
                  <SelectItem value="custom">Custom range</SelectItem>
                </SelectContent>
              </Select>
              
              <Button variant="outline" onClick={handleExport}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              
              <Button onClick={handleCustomize}>
                <Edit className="h-4 w-4 mr-2" />
                Customize
              </Button>
            </div>
          </div>
        </div>

        {/* Dashboard Content */}
        <div className="p-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <KPICard
              title="Total Sales"
              value={`$${metrics?.totalSales || '0'}`}
              change={`${metrics?.salesGrowth || '0'}%`}
              changeType="positive"
              icon="dollar-sign"
              comparison={`+$27,120`}
              comparisonLabel="vs last period"
            />
            <KPICard
              title="Customer Satisfaction"
              value={`${metrics?.customerSatisfaction || '0'}/5`}
              change={`${metrics?.satisfactionGrowth || '0'}`}
              changeType="positive"
              icon="users"
              comparison={`${metrics?.reviewCount || '0'} reviews`}
              comparisonLabel="based on"
            />
            <KPICard
              title="Avg Response Time"
              value={`${metrics?.responseTime || '0'} min`}
              change={`${metrics?.responseImprovement || '0'}%`}
              changeType="positive"
              icon="clock"
              comparison="< 3 min"
              comparisonLabel="target:"
            />
            <KPICard
              title="Team Productivity"
              value={`${metrics?.teamProductivity || '0'}%`}
              change={`${metrics?.productivityGrowth || '0'}%`}
              changeType="positive"
              icon="chart-line"
              comparison="A+"
              comparisonLabel="efficiency score"
            />
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <SalesChart />
            <ProductivityChart />
          </div>

          {/* Team Performance Section */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2">
              <TeamTable />
            </div>
            <PerformanceBreakdown />
          </div>
        </div>
      </div>

      <CustomizationModal 
        isOpen={isCustomizationOpen}
        onClose={() => setIsCustomizationOpen(false)}
      />
    </div>
  );
}
