import { Camera, CheckSquare, Sprout } from "lucide-react";
import { Container } from "@/components/ui/Container";

const STEPS = [
  {
    icon: Camera,
    label: "ছবি তুলুন",
  },
  {
    icon: Sprout,
    label: "ফলাফল দেখুন",
  },
  {
    icon: CheckSquare,
    label: "করণীয় জানুন",
  },
] as const;

/**
 * Quiet three-step strip explaining the plant check flow.
 */
export function HowItWorksStrip() {
  return (
    <section aria-label="কীভাবে কাজ করে" className="pb-10 sm:pb-12 lg:pb-16">
      <Container>
        <div className="rounded-xl border border-border bg-surface-muted px-4 py-4 sm:px-6 sm:py-5">
          <ol className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <li
                  key={step.label}
                  className="flex items-center justify-start gap-2.5 sm:justify-center"
                >
                  <Icon
                    className="h-5 w-5 shrink-0 text-primary"
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                  <span className="text-base font-medium text-foreground">
                    {step.label}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </Container>
    </section>
  );
}
