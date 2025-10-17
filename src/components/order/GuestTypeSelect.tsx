import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Home, User } from "lucide-react";

interface GuestTypeSelectProps {
  onSelect: (isInhouse: boolean) => void;
}

export const GuestTypeSelect = ({ onSelect }: GuestTypeSelectProps) => {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-center mb-6">Are you an inhouse guest?</h2>
      
      <div className="grid gap-4">
        <Card className="p-6 cursor-pointer hover:shadow-lg transition-all border-2 hover:border-primary"
              onClick={() => onSelect(true)}>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-full">
              <Home className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-lg">Yes, I'm staying here</h3>
              <p className="text-sm text-muted-foreground">Charge to my room</p>
            </div>
          </div>
        </Card>

        <Card className="p-6 cursor-pointer hover:shadow-lg transition-all border-2 hover:border-secondary"
              onClick={() => onSelect(false)}>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-secondary/10 rounded-full">
              <User className="h-6 w-6 text-secondary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-lg">No, I'm a walk-in guest</h3>
              <p className="text-sm text-muted-foreground">Pay at the counter</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
