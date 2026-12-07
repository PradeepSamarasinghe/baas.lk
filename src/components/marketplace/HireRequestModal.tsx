"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, Loader2, Send } from "lucide-react";

interface HireRequestModalProps {
  workerProfileId: string;
  workerName: string;
  trades: string[];
  isAvailable: boolean;
  isVerified: boolean;
}

export function HireRequestModal({
  workerProfileId,
  workerName,
  trades,
  isAvailable,
  isVerified,
}: HireRequestModalProps) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [service, setService] = useState(trades[0] ?? "");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [budget, setBudget] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleTriggerClick = () => {
    if (status === "unauthenticated") {
      router.push(`/auth/login?callbackUrl=${encodeURIComponent(`/workers/${workerProfileId}`)}`);
      return;
    }
    setError(null);
    setSubmitted(false);
    setOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/hire-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workerProfileId,
          service,
          description,
          location,
          preferredDate: preferredDate || null,
          budget: budget || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to send hire request.");
        return;
      }

      setSubmitted(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const role = session?.user?.role;
  const isNonCustomer = status === "authenticated" && role && role !== "CUSTOMER" && role !== "CONTRACTOR";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          size="lg"
          disabled={!isVerified || !isAvailable || status === "loading"}
          onClick={(e) => {
            if (status === "unauthenticated") {
              e.preventDefault();
              handleTriggerClick();
            }
          }}
          className="w-full sm:w-auto rounded-xl bg-primary text-white hover:bg-primary/90 font-semibold h-12 px-6"
        >
          <Send className="w-4 h-4 mr-2" />
          {!isVerified
            ? "Verification Pending"
            : !isAvailable
              ? "Currently Unavailable"
              : "Send Hire Request"}
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Hire {workerName}</DialogTitle>
          <DialogDescription>
            Send a direct hire request with your job details. {workerName} will review and accept or decline.
          </DialogDescription>
        </DialogHeader>

        {isNonCustomer ? (
          <div className="py-4 space-y-3 text-sm text-muted-foreground">
            <p>
              You are currently signed in as a <strong>{role.toLowerCase()}</strong>. Only customer accounts can send hire requests.
            </p>
          </div>
        ) : submitted ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-lg">Hire Request Sent</h3>
              <p className="text-sm text-muted-foreground">
                Your request has been sent to {workerName}. You can track its status from your dashboard.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
              <Button asChild className="bg-primary text-white hover:bg-primary/90">
                <Link href="/customer/dashboard">Go to Dashboard</Link>
              </Button>
              <Button variant="outline" onClick={() => setOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm font-medium">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="hire-service">Requested Service</Label>
              <Input
                id="hire-service"
                value={service}
                onChange={(e) => setService(e.target.value)}
                placeholder="e.g., Electrical wiring, Plumbing repair"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="hire-description">Job Description</Label>
              <Textarea
                id="hire-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what needs to be done, size of the job, and any helpful details..."
                rows={4}
                required
                minLength={10}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="hire-location">Location / Town</Label>
                <Input
                  id="hire-location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Nugegoda, Colombo"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="hire-date">Preferred Date (Optional)</Label>
                <Input
                  id="hire-date"
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="hire-budget">Estimated Budget in LKR (Optional)</Label>
              <Input
                id="hire-budget"
                type="number"
                min={0}
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="e.g., 5000"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="bg-primary text-white hover:bg-primary/90"
              >
                {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Send Request
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
