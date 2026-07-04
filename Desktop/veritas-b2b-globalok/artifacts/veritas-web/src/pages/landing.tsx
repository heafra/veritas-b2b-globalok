import { useLocation } from "wouter";
import { Shield, Globe, Zap, Lock, ArrowRight, CheckCircle, Building2, BarChart3, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-semibold tracking-tight">Veritas B2B Global</span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate("/sign-in")}>Sign In</Button>
            <Button size="sm" onClick={() => navigate("/sign-up")}>Open Account</Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-2 border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary mb-8 tracking-wider uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              Global B2B Payment Infrastructure
            </div>
            <h1 className="text-6xl font-bold leading-tight tracking-tight mb-6">
              Move Capital Across<br />Borders. Instantly.
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mb-10">
              Veritas B2B Global is the institutional-grade payment gateway trusted by enterprises for cross-border transactions, multi-currency settlement, and regulatory-compliant fund management.
            </p>
            <div className="flex items-center gap-4">
              <Button size="lg" className="gap-2" onClick={() => navigate("/sign-up")}>
                Open Business Account <ArrowRight className="w-4 h-4" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate("/sign-in")}>
                Access Portal
              </Button>
            </div>
          </div>
          <div className="mt-20 grid grid-cols-2 sm:grid-cols-4 gap-px border border-border bg-border">
            {[
              { label: "Daily Volume", value: "$2.4B+" },
              { label: "Countries", value: "180+" },
              { label: "Uptime SLA", value: "99.99%" },
              { label: "Enterprise Clients", value: "12,000+" },
            ].map((s) => (
              <div key={s.label} className="bg-background p-6 sm:p-8">
                <div className="text-2xl sm:text-3xl font-bold text-primary mb-1.5 truncate">{s.value}</div>
                <div className="text-sm text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <div className="mb-16">
            <div className="text-xs uppercase tracking-widest text-primary mb-4">Capabilities</div>
            <h2 className="text-4xl font-bold">Built for Enterprise Scale</h2>
          </div>
          <div className="grid grid-cols-3 gap-px bg-border border border-border">
            {[
              {
                icon: Globe,
                title: "Multi-Currency Settlement",
                desc: "Settle in 60+ currencies with real-time FX rates. No hidden spreads. Full transparency on every transaction.",
              },
              {
                icon: Shield,
                title: "AML & KYB Compliance",
                desc: "Built-in anti-money laundering checks and Know Your Business verification to keep you compliant globally.",
              },
              {
                icon: Zap,
                title: "Instant Fund Movement",
                desc: "SWIFT, SEPA, and crypto rails for near-instant settlement. Funds clear in hours, not days.",
              },
              {
                icon: Lock,
                title: "Bank-Grade Security",
                desc: "End-to-end encryption, multi-factor authentication, and real-time fraud monitoring on every payment.",
              },
              {
                icon: BarChart3,
                title: "Real-Time Analytics",
                desc: "Live dashboards with transaction flow visibility, reconciliation tools, and exportable audit trails.",
              },
              {
                icon: RefreshCw,
                title: "API-First Architecture",
                desc: "RESTful APIs and webhooks for full integration into your ERP, treasury, or accounting systems.",
              },
            ].map((f) => (
              <div key={f.title} className="bg-background p-8 group">
                <div className="w-10 h-10 border border-primary/30 flex items-center justify-center mb-6 group-hover:bg-primary/10 transition-colors">
                  <f.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-3">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-6 border-t border-border bg-card">
        <div className="max-w-7xl mx-auto">
          <div className="mb-16">
            <div className="text-xs uppercase tracking-widest text-primary mb-4">Process</div>
            <h2 className="text-4xl font-bold">Streamlined Onboarding</h2>
          </div>
          <div className="grid grid-cols-3 gap-8">
            {[
              { step: "01", title: "Register Your Business", desc: "Complete our streamlined KYB verification with business documentation. Approval in under 48 hours." },
              { step: "02", title: "Fund Your Account", desc: "Deposit via Bitcoin or bank wire. Your funds are held in segregated, insured accounts." },
              { step: "03", title: "Execute Globally", desc: "Send payments to 180+ countries. Track every transaction in real time with full audit history." },
            ].map((s) => (
              <div key={s.step} className="border border-border p-8">
                <div className="text-5xl font-bold text-primary/20 mb-4 font-mono">{s.step}</div>
                <h3 className="font-semibold text-lg mb-3">{s.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust */}
      <section className="py-24 px-6 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <div className="mb-16">
            <div className="text-xs uppercase tracking-widest text-primary mb-4">Compliance</div>
            <h2 className="text-4xl font-bold">Regulated. Audited. Trusted.</h2>
          </div>
          <div className="grid grid-cols-2 gap-8">
            {[
              { title: "AML/CTF Framework", desc: "Full anti-money laundering and counter-terrorism financing compliance integrated at every transaction layer." },
              { title: "GDPR & Data Protection", desc: "Enterprise-grade data residency controls and full GDPR compliance across all jurisdictions." },
              { title: "ISO 27001 Certified", desc: "Information security management certified to the highest international standard." },
              { title: "PCI DSS Level 1", desc: "The highest tier of PCI compliance for payment card industry data security standards." },
            ].map((c) => (
              <div key={c.title} className="flex gap-4 p-6 border border-border">
                <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-semibold mb-2">{c.title}</div>
                  <p className="text-sm text-muted-foreground">{c.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 border-t border-border bg-primary/5">
        <div className="max-w-4xl mx-auto text-center">
          <Building2 className="w-12 h-12 text-primary mx-auto mb-8" />
          <h2 className="text-4xl font-bold mb-6">Ready to Move Capital at Scale?</h2>
          <p className="text-lg text-muted-foreground mb-10">
            Join thousands of enterprises that rely on Veritas B2B Global for their cross-border payment infrastructure.
          </p>
          <Button size="lg" className="gap-2" onClick={() => navigate("/sign-up")}>
            Open Business Account <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-10 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 bg-primary flex items-center justify-center">
              <Shield className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm font-medium">Veritas B2B Global</span>
          </div>
          <div className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Veritas B2B Global. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
