import Link from "next/link";
import { FreePageShell } from "@/modules/free/components";
import { pageMetadata } from "@/modules/seo";
import { RateCalculator } from "@/modules/tools/rate-calculator";

export const metadata = pageMetadata({
  title: "Freelance Hourly Rate Calculator (PKR to USD)",
  description:
    "Find the hourly rate in USD you need to earn your target monthly income in PKR, after platform fees, withdrawal fees and tax. Free calculator for developers.",
  path: "/tools/freelance-rate-calculator",
});

export default function RateCalculatorPage() {
  return (
    <FreePageShell
      eyebrow="Free tool · Freelancing"
      title={
        <>
          Freelance <span className="text-gradient">Rate Calculator</span>
        </>
      }
      intro="Start from the income you want in PKR and work backwards to the hourly rate in USD you need to charge — after fees and tax."
      crumbs={[
        { name: "Home", path: "/" },
        { name: "Tools", path: "/tools" },
        { name: "Freelance Rate Calculator", path: "/tools/freelance-rate-calculator" },
      ]}
      explainer={
        <>
          <h2>How the calculation works</h2>
          <p>
            Your take-home income is what&apos;s left after the platform fee, transfer fees and tax. The calculator divides
            your target by what you keep (for example, 90% after a 10% platform fee), converts to USD at the rate you enter,
            and spreads it over your billable hours for an average month (52 weeks ÷ 12).
          </p>
          <h2>Pricing tips for developers</h2>
          <ul>
            <li>Price on the value you deliver, not just your hours — this number is your floor, not your target.</li>
            <li>Specialise. &ldquo;.NET modernisation&rdquo; earns more than &ldquo;web developer&rdquo;.</li>
            <li>Raise your rate with every new client once you have testimonials.</li>
          </ul>
          <p>
            Want the full playbook? Get the free <Link href="/newsletter">Developer Side-Income Starter Kit</Link>.
          </p>
        </>
      }
    >
      <RateCalculator />
    </FreePageShell>
  );
}
