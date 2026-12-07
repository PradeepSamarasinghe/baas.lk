import { DocumentUpload } from "@/components/onboarding/DocumentUpload";

export default function WorkerDocumentsPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 sm:p-12">
      <div className="w-full max-w-lg space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="text-center space-y-2">
          <h2 className="text-sm font-semibold tracking-widest text-teal-600 uppercase">
            Onboarding Step 2 of 2
          </h2>
          <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900">
            Verify your identity
          </h1>
          <p className="text-lg text-zinc-500">
            This information is private and used only for verification purposes.
          </p>
        </div>

        <DocumentUpload />
      </div>
    </div>
  );
}
