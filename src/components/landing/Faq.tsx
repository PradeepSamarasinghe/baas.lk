import Link from "next/link";

const questions = [
  {
    question: "How do I sign in or create an account?",
    answer:
      "Choose Sign in or Get started, enter your Sri Lankan mobile number, and verify the code sent to you. New users then choose whether they want to hire workers or offer services.",
  },
  {
    question: "Is there a separate sign-up form?",
    answer:
      "No. Sign-in and account creation use the same phone verification flow. If your number is new, Baas.lk will guide you through creating your profile.",
  },
  {
    question: "How do I hire a professional?",
    answer:
      "Create a customer account, complete your profile, post a job, and compare quotes from professionals before choosing who to hire.",
  },
  {
    question: "How can I offer my services as a worker?",
    answer:
      "Create an account, choose the worker role, complete your profile, and submit the requested identity documents for manual review.",
  },
  {
    question: "Does Baas.lk process payments?",
    answer:
      "Payment processing is not enabled yet. Milestone approval tracks work progress only; it does not transfer money or provide escrow.",
  },
];

const Faq = () => (
  <section id="faq" className="scroll-mt-20 bg-white py-20 md:py-24">
    <div className="mx-auto max-w-4xl px-4">
      <div className="mb-10 text-center">
        <p className="mb-3 text-sm font-bold uppercase tracking-[0.15em] text-secondary">
          Helpful answers
        </p>
        <h2 className="font-display text-3xl font-bold leading-tight text-primary md:text-4xl">
          Frequently asked questions
        </h2>
      </div>

      <div className="space-y-3">
        {questions.map(({ question, answer }) => (
          <details
            key={question}
            className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm open:border-secondary sm:p-6"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary">
              {question}
              <span
                aria-hidden="true"
                className="shrink-0 text-xl text-primary transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="mt-4 max-w-3xl pr-8 leading-relaxed text-gray-600">
              {answer}
            </p>
          </details>
        ))}
      </div>

      <div className="mt-10 text-center">
        <Link
          href="/auth/login"
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-6 py-3 font-bold text-white transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary"
        >
          Sign in or get started
        </Link>
      </div>
    </div>
  </section>
);

export default Faq;
