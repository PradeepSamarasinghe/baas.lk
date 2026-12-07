"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Calendar,
  CheckCircle2,
  Loader2,
  MapPin,
  Phone,
  XCircle,
  MessageSquare,
} from "lucide-react";

interface HireRequestItem {
  id: string;
  service: string;
  description: string;
  location: string;
  preferredDate: string | null;
  budget: string | number | null;
  status: "PENDING" | "ACCEPTED" | "DECLINED" | "COMPLETED" | "CANCELLED";
  createdAt: string;
  workerProfile?: {
    id: string;
    baseDailyRate: string | number | null;
    whatsappNumber: string | null;
    district: { name: string } | null;
    user: { fullName: string | null; phone: string | null };
    trades: { trade: { name: string } }[];
  };
  customer?: {
    userId: string;
    town: string | null;
    district: { name: string } | null;
    user: { fullName: string | null; phone: string };
  };
}

const statusStyles: Record<HireRequestItem["status"], string> = {
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  ACCEPTED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  DECLINED: "bg-rose-50 text-rose-700 border-rose-200",
  COMPLETED: "bg-primary/10 text-primary border-primary/20",
  CANCELLED: "bg-slate-100 text-slate-600 border-slate-200",
};

export function HireRequestsList({ role }: { role: "CUSTOMER" | "WORKER" }) {
  const [requests, setRequests] = useState<HireRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/hire-requests");
      if (!res.ok) throw new Error("Failed to load hire requests");
      const data = await res.json();
      setRequests(data.hireRequests ?? []);
    } catch {
      setError("Could not load hire requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const updateStatus = async (
    id: string,
    status: "ACCEPTED" | "DECLINED" | "COMPLETED" | "CANCELLED"
  ) => {
    setUpdatingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/hire-requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update status.");
        return;
      }
      setRequests((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
    } catch {
      setError("Network error while updating request.");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-10 text-slate-500">
        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
        Loading hire requests...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 rounded-xl bg-destructive/10 text-destructive text-sm font-medium">
          {error}
        </div>
      )}

      {requests.length === 0 ? (
        <Card className="border-slate-200">
          <CardContent className="py-10 text-center text-slate-500 text-sm">
            {role === "WORKER"
              ? "No incoming hire requests yet. Make sure your profile is complete and available."
              : "You haven't sent any hire requests yet. Browse verified workers to get started."}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {requests.map((req) => {
            const isUpdating = updatingId === req.id;
            const counterpartName =
              role === "WORKER"
                ? req.customer?.user.fullName || "Customer"
                : req.workerProfile?.user.fullName || "Worker";

            return (
              <Card key={req.id} className="border-slate-200 shadow-sm">
                <CardHeader className="pb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="space-y-1">
                    <CardTitle className="text-base font-bold text-slate-900">
                      {req.service}
                    </CardTitle>
                    <p className="text-sm text-slate-600">
                      {role === "WORKER" ? "From: " : "Worker: "}
                      {role === "CUSTOMER" && req.workerProfile ? (
                        <Link
                          href={`/workers/${req.workerProfile.id}`}
                          className="font-semibold text-primary hover:underline"
                        >
                          {counterpartName}
                        </Link>
                      ) : (
                        <span className="font-semibold text-slate-800">
                          {counterpartName}
                        </span>
                      )}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={`w-fit font-semibold ${statusStyles[req.status]}`}
                  >
                    {req.status}
                  </Badge>
                </CardHeader>

                <CardContent className="space-y-4">
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {req.description}
                  </p>

                  <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-primary" />
                      {req.location}
                    </span>
                    {req.preferredDate && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-primary" />
                        {new Date(req.preferredDate).toLocaleDateString()}
                      </span>
                    )}
                    {req.budget && (
                      <span className="font-semibold text-slate-700">
                        Budget: LKR {Number(req.budget).toLocaleString()}
                      </span>
                    )}
                  </div>

                  {/* Contact info when accepted */}
                  {role === "CUSTOMER" &&
                    (req.status === "ACCEPTED" || req.status === "COMPLETED") &&
                    (req.workerProfile?.user.phone || req.workerProfile?.whatsappNumber) && (
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center gap-4 text-sm text-emerald-900">
                        {req.workerProfile.user.phone && (
                          <a
                            href={`tel:${req.workerProfile.user.phone}`}
                            className="inline-flex items-center gap-1.5 font-semibold hover:underline"
                          >
                            <Phone className="w-4 h-4" />
                            {req.workerProfile.user.phone}
                          </a>
                        )}
                        {req.workerProfile.whatsappNumber && (
                          <a
                            href={`https://wa.me/${req.workerProfile.whatsappNumber.replace(/\D/g, "")}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 font-semibold hover:underline"
                          >
                            <MessageSquare className="w-4 h-4" />
                            WhatsApp
                          </a>
                        )}
                      </div>
                    )}

                  {role === "WORKER" &&
                    (req.status === "ACCEPTED" || req.status === "COMPLETED") &&
                    req.customer?.user.phone && (
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-sm text-emerald-900">
                        <a
                          href={`tel:${req.customer.user.phone}`}
                          className="inline-flex items-center gap-1.5 font-semibold hover:underline"
                        >
                          <Phone className="w-4 h-4" />
                          {req.customer.user.phone}
                        </a>
                      </div>
                    )}

                  {/* Actions */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {role === "WORKER" && req.status === "PENDING" && (
                      <>
                        <Button
                          size="sm"
                          disabled={isUpdating}
                          onClick={() => updateStatus(req.id, "ACCEPTED")}
                          className="bg-primary text-white hover:bg-primary/90"
                        >
                          <CheckCircle2 className="w-4 h-4 mr-1.5" />
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isUpdating}
                          onClick={() => updateStatus(req.id, "DECLINED")}
                          className="text-rose-600 border-rose-200 hover:bg-rose-50"
                        >
                          <XCircle className="w-4 h-4 mr-1.5" />
                          Decline
                        </Button>
                      </>
                    )}

                    {role === "WORKER" && req.status === "ACCEPTED" && (
                      <Button
                        size="sm"
                        disabled={isUpdating}
                        onClick={() => updateStatus(req.id, "COMPLETED")}
                        className="bg-primary text-white hover:bg-primary/90"
                      >
                        <CheckCircle2 className="w-4 h-4 mr-1.5" />
                        Mark Completed
                      </Button>
                    )}

                    {role === "CUSTOMER" && req.status === "PENDING" && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={isUpdating}
                        onClick={() => updateStatus(req.id, "CANCELLED")}
                      >
                        Cancel Request
                      </Button>
                    )}

                    {role === "CUSTOMER" && req.status === "ACCEPTED" && (
                      <Button
                        size="sm"
                        disabled={isUpdating}
                        onClick={() => updateStatus(req.id, "COMPLETED")}
                        className="bg-primary text-white hover:bg-primary/90"
                      >
                        <CheckCircle2 className="w-4 h-4 mr-1.5" />
                        Mark Completed
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
