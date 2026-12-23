import { Container } from "@/components/ui/Container";

function OrganicBadgeIcon() {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      className="h-7 w-7 shrink-0"
      aria-hidden="true"
    >
      <circle cx="14" cy="14" r="11" fill="#FBF1DF" />
      <path
        d="M8.5 18.5C9 11.5 14 7.5 20.5 7.5C20.5 14 16.5 19 9.5 19.5"
        stroke="#1B4332"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 20L15.5 12.5"
        stroke="#1B4332"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function FastDeliveryIcon() {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      className="h-7 w-7 shrink-0"
      aria-hidden="true"
    >
      <rect x="4" y="8" width="13" height="10" rx="1.5" fill="#FBF1DF" />
      <path
        d="M4.5 9.5C4.5 8.67 5.17 8 6 8H16.5V18H4.5V9.5Z"
        stroke="#1B4332"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 11H20.2L23.5 14.5V18H16.5V11Z"
        stroke="#1B4332"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="9" cy="19" r="2.2" fill="#FAF8F3" stroke="#1B4332" strokeWidth="1.5" />
      <circle cx="19.5" cy="19" r="2.2" fill="#FAF8F3" stroke="#1B4332" strokeWidth="1.5" />
    </svg>
  );
}

function SpecialistIcon() {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      className="h-7 w-7 shrink-0"
      aria-hidden="true"
    >
      <circle cx="14" cy="14" r="10.5" fill="#FBF1DF" />
      <path
        d="M7.5 14.5C7.5 10.63 10.41 7.5 14 7.5C17.59 7.5 20.5 10.63 20.5 14.5"
        stroke="#1B4332"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <rect
        x="6.5"
        y="13.5"
        width="3.2"
        height="5.5"
        rx="1.6"
        stroke="#1B4332"
        strokeWidth="1.5"
      />
      <rect
        x="18.3"
        y="13.5"
        width="3.2"
        height="5.5"
        rx="1.6"
        stroke="#1B4332"
        strokeWidth="1.5"
      />
      <path
        d="M19.8 18.8C19.8 20.6 17.6 21.5 14.5 21.5"
        stroke="#1B4332"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ReturnPolicyIcon() {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      className="h-7 w-7 shrink-0"
      aria-hidden="true"
    >
      <rect x="6" y="8" width="15" height="12.5" rx="2" fill="#FBF1DF" />
      <path
        d="M6.5 11L13.5 7L20.5 11V17.5L13.5 21.5L6.5 17.5V11Z"
        stroke="#1B4332"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 11L13.5 15L20.5 11"
        stroke="#1B4332"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M13.5 15V21.5"
        stroke="#1B4332"
        strokeWidth="1.5"
      />
    </svg>
  );
}

const VALUE_ITEMS = [
  {
    Icon: OrganicBadgeIcon,
    title: "১০০% জৈব ও খাঁটি",
    subtitle: "নিরাপদ ও পরীক্ষিত পণ্য",
  },
  {
    Icon: FastDeliveryIcon,
    title: "দ্রুত হোম ডেলিভারি",
    subtitle: "ঢাকায় ২৪–৪৮ ঘণ্টায়",
  },
  {
    Icon: SpecialistIcon,
    title: "বিশেষজ্ঞ পরামর্শ",
    subtitle: "ফ্রি AI ও কৃষি সহায়তা",
  },
  {
    Icon: ReturnPolicyIcon,
    title: "সহজ রিটার্ন পলিসি",
    subtitle: "৭ দিনের নিশ্চিত সুবিধা",
  },
] as const;

/**
 * Refined editorial 4-item trust strip using bespoke duotone botanical SVG marks.
 */
export function TrustStrip() {
  return (
    <section
      aria-label="সেবা ও সুবিধা"
      className="border-b border-border/80 bg-[#FAF8F3]"
    >
      <Container>
        <div className="grid grid-cols-2 gap-x-4 gap-y-4 py-5 md:grid-cols-4 md:gap-0 md:divide-x md:divide-border/75">
          {VALUE_ITEMS.map(({ Icon, title, subtitle }) => (
            <div
              key={title}
              className="flex items-center gap-3 md:justify-center md:px-5"
            >
              <Icon />
              <div className="min-w-0">
                <p className="truncate text-[13px] font-bold text-foreground sm:text-sm">
                  {title}
                </p>
                <p className="truncate text-[11px] text-foreground-muted">
                  {subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
