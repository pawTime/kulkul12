import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft } from "lucide-react";

interface GuestInfoFormProps {
  onSubmit: (info: { roomNumber: string; guestName: string }) => void;
  onBack: () => void;
}

export const GuestInfoForm = ({ onSubmit, onBack }: GuestInfoFormProps) => {
  const [roomNumber, setRoomNumber] = useState("");
  const [guestName, setGuestName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomNumber.trim() && guestName.trim()) {
      onSubmit({ roomNumber, guestName });
    }
  };

  return (
    <Card className="p-6">
      <Button
        variant="ghost"
        size="sm"
        onClick={onBack}
        className="mb-4"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>

      <h2 className="text-2xl font-bold mb-6">Guest Information</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="roomNumber">Room Number *</Label>
          <Input
            id="roomNumber"
            type="text"
            placeholder="Enter your room number"
            value={roomNumber}
            onChange={(e) => setRoomNumber(e.target.value)}
            required
            className="mt-1"
          />
        </div>

        <div>
          <Label htmlFor="guestName">Guest Name *</Label>
          <Input
            id="guestName"
            type="text"
            placeholder="Enter your name"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            required
            className="mt-1"
          />
        </div>

        <Button type="submit" className="w-full btn-primary">
          Continue to Menu
        </Button>
      </form>
    </Card>
  );
};
