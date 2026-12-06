import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";

export default async function RoleCheckPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/auth/login");
  }

  const role = (session.user as any).role;

  if (!role) {
    // New user, needs to pick a role
    redirect("/auth/select-role");
  }

  if (role === "CUSTOMER") {
    const userWithProfile = await db.user.findUnique({
      where: { id: session.user.id } as any,
    });

    if (!userWithProfile?.fullName) {
      redirect("/onboarding/customer");
    }

    redirect("/customer/dashboard");
  }

  if (role === "WORKER") {
    // We need to check if they've completed setup.
    // If they don't have a name or NIC, redirect to setup
    const userWithProfile = await db.user.findUnique({
      where: { id: session.user.id } as any,
      include: { workerProfile: true } as any,
    });

    if (!userWithProfile?.fullName || !(userWithProfile as any).workerProfile?.nicNumber) {
      redirect("/onboarding/worker");
    }

    redirect("/worker/dashboard");
  }

  if (role === "ADMIN") {
    redirect("/admin/dashboard");
  }

  // Fallback
  redirect("/");
}
