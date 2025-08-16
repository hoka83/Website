import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { X, BarChart3, Users, TrendingUp, Star, FileText, Settings } from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const navigation = [
    { name: "Dashboard", icon: BarChart3, current: true },
    { name: "Team Performance", icon: Users, current: false },
    { name: "Sales Analytics", icon: TrendingUp, current: false },
    { name: "Customer Service", icon: Star, current: false },
    { name: "Reports", icon: FileText, current: false },
    { name: "Settings", icon: Settings, current: false },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-gray-600 bg-opacity-50 z-40 md:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out",
        "md:relative md:translate-x-0 md:flex md:flex-col",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col flex-grow pt-5 overflow-y-auto">
          {/* Logo */}
          <div className="flex items-center justify-between px-4">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-white" />
              </div>
              <div className="ml-3">
                <h1 className="text-lg font-semibold text-gray-900">RetailMetrics</h1>
                <p className="text-xs text-gray-500">Pro Dashboard</p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              className="md:hidden"
              onClick={onClose}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="mt-8 flex-1 px-2 pb-4 space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.name}
                  className={cn(
                    "group flex items-center px-2 py-2 text-sm font-medium rounded-md w-full text-left",
                    item.current
                      ? "bg-primary/10 border-r-2 border-primary text-primary"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  )}
                >
                  <Icon className={cn(
                    "mr-3 h-5 w-5",
                    item.current ? "text-primary" : "text-gray-400"
                  )} />
                  {item.name}
                </button>
              );
            })}
          </nav>

          {/* User Profile */}
          <div className="flex-shrink-0 flex border-t border-gray-200 p-4">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-gray-600">SJ</span>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-700">Sarah Johnson</p>
                <p className="text-xs text-gray-500">Store Manager</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
