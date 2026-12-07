"use client";

import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export function WorkerAvailabilityToggle({
  initialAvailable,
}: {
  initialAvailable: boolean;
}) {
  const [available, setAvailable] = useState(initialAvailable);
  const [saving, setSaving] = useState(false);

  const handleToggle = async (checked: boolean) => {
    setAvailable(checked);
    setSaving(true);
    try {
      const res = await fetch("/api/user/worker-profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAvailable: checked }),
      });
      if (!res.ok) {
        setAvailable(!checked);
      }
    } catch {
      setAvailable(!checked);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-gray-200">
      <div>
        <Label htmlFor="worker-availability" className="font-semibold text-gray-900 cursor-pointer">
          Available for new work
        </Label>
        <p className="text-xs text-gray-500">
          {available
            ? "Customers can send you hire requests."
            : "You are hidden from new hire requests."}
        </p>
      </div>
      <Switch
        id="worker-availability"
        checked={available}
        disabled={saving}
        onCheckedChange={handleToggle}
      />
    </div>
  );
}
