import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DollarSign, Users, Clock, BarChart3, Table, PieChart, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CustomizationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const availableWidgets = [
  { id: "sales-kpi", name: "Sales KPI", icon: DollarSign, color: "text-green-500" },
  { id: "customer-satisfaction", name: "Satisfaction", icon: Star, color: "text-yellow-500" },
  { id: "productivity-chart", name: "Productivity", icon: BarChart3, color: "text-blue-500" },
  { id: "team-table", name: "Team Table", icon: Table, color: "text-purple-500" },
  { id: "response-time", name: "Response Time", icon: Clock, color: "text-amber-500" },
  { id: "breakdown-chart", name: "Breakdown", icon: PieChart, color: "text-indigo-500" },
];

export function CustomizationModal({ isOpen, onClose }: CustomizationModalProps) {
  const { toast } = useToast();

  const handleSave = () => {
    toast({
      title: "Dashboard Updated",
      description: "Your dashboard customization has been saved successfully.",
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Customize Dashboard</DialogTitle>
        </DialogHeader>
        
        <div className="py-4">
          <h4 className="text-sm font-medium text-gray-700 mb-4">Available Widgets</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {availableWidgets.map((widget) => {
              const Icon = widget.icon;
              return (
                <div
                  key={widget.id}
                  className="border border-gray-200 rounded-lg p-3 cursor-pointer hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center">
                    <Icon className={`h-4 w-4 mr-2 ${widget.color}`} />
                    <span className="text-sm">{widget.name}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
