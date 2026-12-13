import { ChevronDown } from "lucide-react";
import { Container } from "@/components/ui/Container";
import type { StorefrontFaq } from "@/lib/api";

const FALLBACK_FAQS: StorefrontFaq[] = [
  {
    id: 1,
    question_bn: "গাছের পাতার ছবি স্ক্যান করতে কি কোনো খরচ হয়?",
    answer_bn: "না, পাতার ছবি দিয়ে সম্ভাব্য সমস্যা ও প্রাথমিক করণীয় দেখা সম্পূর্ণ ফ্রি।",
  },
  {
    id: 2,
    question_bn: "ঢাকা ও ঢাকার বাইরে ডেলিভারি পেতে কত দিন লাগে?",
    answer_bn:
      "ঢাকা সিটির ভেতরে সাধারণত ২৪–৪৮ ঘণ্টায় (ডেলিভারি চার্জ ৳ ৬০) এবং ঢাকার বাইরে ২–৪ কার্যদিবসে (৳ ১২০) পণ্য পৌঁছে যায়।",
  },
  {
    id: 3,
    question_bn: "পণ্য হাতে পেয়ে টাকা পরিশোধ (Cash on Delivery) করা যাবে?",
    answer_bn:
      "হ্যাঁ, বর্তমানে আমাদের সব পণ্যই ক্যাশ অন ডেলিভারি সুবিধায় অর্ডার করা যায়। পণ্য হাতে পেয়ে যাচাই করে মূল্য পরিশোধ করতে পারবেন।",
  },
  {
    id: 4,
    question_bn: "পছন্দের কোনো বাগান পণ্য খুঁজে না পেলে কী করবো?",
    answer_bn:
      "সহায়তা পেজ বা চ্যাট বাটনের মাধ্যমে আমাদের জানালে আমরা স্টকে যুক্ত করার চেষ্টা করবো এবং আপনাকে জানাবো।",
  },
];

/**
 * Accessible FAQ accordion driven by Laravel CMS.
 */
export function FaqSection({ faqs }: { faqs?: StorefrontFaq[] }) {
  const list = faqs && faqs.length > 0 ? faqs : FALLBACK_FAQS;

  return (
    <section aria-labelledby="faq-heading" className="py-8 pb-12 sm:py-10 sm:pb-16">
      <Container className="max-w-4xl">
        <div className="mb-6 text-center">
          <h2 id="faq-heading" className="section-heading">
            সাধারণ জিজ্ঞাসা
          </h2>
          <p className="mt-1 text-sm text-foreground-muted sm:text-base">
            অর্ডার, ডেলিভারি ও পাতার ছবি স্ক্যান সম্পর্কে প্রচলিত প্রশ্নোত্তর।
          </p>
        </div>

        <div className="space-y-2.5">
          {list.map((faq) => (
            <details
              key={faq.id}
              className="group rounded-xl border border-border bg-surface px-4 py-3.5 transition-colors open:border-primary/40 sm:px-5"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-foreground sm:text-base">
                <span>{faq.question_bn}</span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-foreground-muted transition-transform duration-200 group-open:rotate-180 group-open:text-primary"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-2.5 border-t border-border pt-2.5 text-sm leading-relaxed text-foreground-muted">
                {faq.answer_bn}
              </p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
