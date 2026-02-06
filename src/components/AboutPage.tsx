import React from 'react';

interface AboutPageProps {
  onNavigate: (page: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-background pt-24 pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-orbitron text-4xl font-bold text-center mb-8">
          About <span className="text-primary">Us</span>
        </h1>

        <div className="space-y-8">
          <section className="holographic-card p-8 rounded-xl">
            <h2 className="font-orbitron text-2xl font-semibold mb-4">Our Mission</h2>
            <p className="text-muted-foreground leading-relaxed">
              Canada Nano Silver is committed to providing premium wellness products featuring
              ultra-small silver nanoparticles. We combine cutting-edge science with natural wellness
              principles to support your health journey with quality you can trust.
            </p>
          </section>

          <section className="holographic-card p-8 rounded-xl">
            <h2 className="font-orbitron text-2xl font-semibold mb-4">Quality Assurance</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              All our products are manufactured in Canada under strict Good Manufacturing Practice (GMP)
              standards. We employ third-party testing to verify the purity, concentration, and particle
              size of every batch we produce.
            </p>
            <ul className="grid sm:grid-cols-2 gap-4">
              {[
                'GMP Certified Facility',
                'Third-Party Laboratory Tested',
                'ISO 9001 Compliant',
                'Health Canada Registered',
                '99.99% Pure Silver',
                '3-5nm Particle Size',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2 text-muted-foreground">
                  <svg className="w-5 h-5 text-primary flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section className="holographic-card p-8 rounded-xl">
            <h2 className="font-orbitron text-2xl font-semibold mb-4">Research Commitment</h2>
            <p className="text-muted-foreground leading-relaxed">
              Our research portal provides direct access to peer-reviewed scientific literature from PubMed,
              allowing researchers, healthcare professionals, and curious individuals to explore the growing
              body of knowledge surrounding silver nanoparticle technology. We believe in transparency and
              evidence-based information.
            </p>
          </section>

          <section className="holographic-card p-8 rounded-xl">
            <h2 className="font-orbitron text-2xl font-semibold mb-4">AI-Powered Platform</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Our marketing hub leverages Puter.js to provide AI-powered tools for affiliates, distributors,
              and administrators. Generate marketing content, analyze research data, and manage your business
              with the help of 12+ AI models.
            </p>
            <div className="grid sm:grid-cols-3 gap-4 mt-6">
              {[
                { title: 'For Affiliates', desc: 'AI content generation, referral tracking, marketing tools' },
                { title: 'For Distributors', desc: 'Sales management, bulk orders, territory planning' },
                { title: 'For Researchers', desc: 'PubMed portal, disease library, wellness study data' },
              ].map((item, i) => (
                <div key={i} className="p-4 rounded-lg bg-muted/30 border border-border/50">
                  <h4 className="font-orbitron text-sm font-semibold text-primary mb-2">{item.title}</h4>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Partner Programs */}
          <section className="holographic-card p-8 rounded-xl">
            <h2 className="font-orbitron text-2xl font-semibold mb-6">Partner With Us</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="p-6 rounded-xl bg-muted/30 border border-primary/20">
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <h3 className="font-orbitron text-lg font-semibold mb-2">Become a Distributor</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Bulk pricing, exclusive territory rights, marketing materials, and distributor forum access.
                </p>
                <button onClick={() => onNavigate('home')} className="text-primary font-semibold text-sm hover:underline">
                  Apply Now →
                </button>
              </div>
              <div className="p-6 rounded-xl bg-muted/30 border border-accent/20">
                <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
                <h3 className="font-orbitron text-lg font-semibold mb-2">Become an Affiliate</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Earn commissions by referring customers. Track clicks, conversions, and receive payouts.
                </p>
                <button onClick={() => onNavigate('home')} className="text-accent font-semibold text-sm hover:underline">
                  Apply Now →
                </button>
              </div>
            </div>
          </section>

          {/* Certifications */}
          <section className="py-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {[
                { label: 'GMP Certified', desc: 'Good Manufacturing Practice' },
                { label: 'Lab Tested', desc: 'Third-Party Verified' },
                { label: 'ISO 9001', desc: 'Quality Management' },
                { label: 'Made in Canada', desc: 'Canadian Facility' },
              ].map((cert, i) => (
                <div key={i} className="text-center holographic-card p-4 rounded-xl">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-3">
                    <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <h4 className="font-orbitron text-sm font-semibold mb-1">{cert.label}</h4>
                  <p className="text-xs text-muted-foreground">{cert.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <div className="text-center text-xs text-muted-foreground p-4 rounded-lg bg-muted/20">
            Products are sold for research purposes only. Not intended to diagnose, treat, cure, or prevent any disease.
            Always consult a qualified healthcare professional for medical advice.
          </div>
        </div>
      </div>
    </div>
  );
};
