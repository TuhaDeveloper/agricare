import { Plus } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container } from "@/components/ui/Container";
import type { StorefrontFaq } from "@/lib/api";
import { buildFaqSchema } from "@/lib/seo";

const FALLBACK_FAQS: StorefrontFaq[] = [
  {
    id: 1,
    question_bn: "কীভাবে সঠিক মাটি নির্বাচন করব?",
    answer_bn:
      "টবের গাছের জন্য হালকা ও ঝরঝরে মাটি সবচেয়ে ভালো। আমাদের রেডি জৈব পটিং মিক্সে দোআঁশ মাটি, ভার্মি কম্পোস্ট ও কোকোপিটের সুষম মিশ্রণ থাকে যা সরাসরি ব্যবহার করতে পারবেন।",
  },
  {
    id: 2,
    question_bn: "অর্ডার ডেলিভারি হতে কতদিন সময় লাগে?",
    answer_bn:
      "ঢাকা সিটির ভেতরে সাধারণত ২৪–৪৮ ঘণ্টায় (ডেলিভারি চার্জ ৳ ৬০) এবং ঢাকার বাইরে ২–৪ কার্যদিবসে (৳ ১২০) পণ্য পৌঁছে যায়।",
  },
  {
    id: 3,
    question_bn: "গাছের রোগ নির্ণয় সেবাটি কি বিনামূল্যে?",
    answer_bn:
      "হ্যাঁ, পাতার ছবি আপলোড করে সম্ভাব্য রোগ শনাক্তকরণ ও প্রাথমিক করণীয় জানা সম্পূর্ণ বিনামূল্যে।",
  },
  {
    id: 4,
    question_bn: "ক্যাশ অন ডেলিভারি কি উপলব্ধ?",
    answer_bn:
      "হ্যাঁ, আমাদের সব পণ্যই ক্যাশ অন ডেলিভারি সুবিধায় অর্ডার করা যায়। পণ্য হাতে পেয়ে যাচাই করে মূল্য পরিশোধ করতে পারবেন।",
  },
];

/**
 * Full-width FAQ accordion matching the ChashGhor storefront design.
 */
export function FaqSection({ faqs }: { faqs?: StorefrontFaq[] }) {
  const list = faqs && faqs.length > 0 ? faqs : FALLBACK_FAQS;

  return (
    <section
      aria-labelledby="faq-heading"
      className="bg-background pt-8 pb-14 sm:pt-10 sm:pb-16 lg:pb-20"
    >
      <JsonLd data={buildFaqSchema(list)} />
      <Container>
        <div className="mb-6 space-y-0.5 sm:mb-7">
          <p className="text-xs font-semibold text-accent-warm sm:text-[13px]">
            সাধারণ জিজ্ঞাসা
          </p>
          <h2
            id="faq-heading"
            className="text-2xl font-extrabold tracking-tight text-foreground sm:text-[1.75rem]"
          >
            সচরাচর জিজ্ঞাসিত প্রশ্নসমূহ
          </h2>
        </div>

        <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface-tint">
          {list.map((faq) => (
            <details key={faq.id} className="group transition-colors open:bg-surface">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-sm font-bold text-foreground transition-colors hover:bg-surface/80 sm:px-6 sm:py-4.5 sm:text-base">
                <span>{faq.question_bn}</span>
                <Plus
                  className="h-4.5 w-4.5 shrink-0 text-foreground-muted transition-transform duration-200 group-open:rotate-45 group-open:text-primary"
                  aria-hidden="true"
                />
              </summary>
              <p className="px-5 pb-4 text-sm leading-relaxed text-foreground-muted sm:px-6 sm:pb-5">
                {faq.answer_bn}
              </p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
