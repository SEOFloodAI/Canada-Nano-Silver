import React from 'react';
import { Hero } from './Hero';

interface HomePageProps {
  onNavigate: (page: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-background">
      <Hero onNavigate={onNavigate} />

      {/* Scientific Excellence Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 mb-6">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-sm font-medium text-primary">Premium Wellness Products</span>
            </div>
            <h2 className="font-orbitron text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-cyan-400 to-accent">
                SIVERS Technology
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Our proprietary nano silver formulation is manufactured in a GMP-certified Canadian facility.
              Each batch is third-party tested for purity, concentration, and particle size consistency.
            </p>
          </div>

          {/* Particle Size Visualization */}
          <div className="grid lg:grid-cols-2 gap-12 items-center mb-20">
            <div className="relative">
              <div className="aspect-square rounded-2xl bg-gradient-to-br from-primary/20 via-accent/20 to-primary/20 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,255,255,0.1)_0%,transparent_50%)]" />
                <div className="relative w-64 h-64">
                  {[...Array(20)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute w-2 h-2 rounded-full bg-primary/60 animate-float"
                      style={{
                        left: `${Math.random() * 100}%`,
                        top: `${Math.random() * 100}%`,
                        animationDelay: `${Math.random() * 3}s`,
                        animationDuration: `${3 + Math.random() * 2}s`,
                      }}
                    />
                  ))}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <p className="font-orbitron text-6xl font-bold text-primary">10-20</p>
                      <p className="text-2xl text-accent font-orbitron">nanometers</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="font-orbitron text-2xl font-semibold">Why Particle Size Matters</h3>
              <div className="space-y-4">
                {[
                  { title: 'Optimal Bioavailability', desc: '3-5nm particles maximize surface area for enhanced effectiveness' },
                  { title: 'Stable Suspension', desc: 'Our proprietary process prevents agglomeration and settling' },
                  { title: '99.99% Pure Silver', desc: 'Pharmaceutical-grade silver in purified water, nothing else' },
                  { title: 'Third-Party Verified', desc: 'Every batch tested by independent laboratories' },
                ].map((item, i) => (
                  <div key={i} className="flex gap-4 p-4 rounded-xl bg-muted/50 border border-border/50">
                    <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                      <span className="text-primary font-orbitron font-bold">{i + 1}</span>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">{item.title}</h4>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-orbitron text-3xl sm:text-4xl font-bold mb-4">
              Research-Grade <span className="text-primary">Products</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Canadian-made nano silver solutions for research and laboratory applications
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: '10ppm Solution', price: '$49.99', desc: '500ml - Research Grade' },
              { name: '20ppm Solution', price: '$79.99', desc: '500ml - Enhanced Potency' },
              { name: 'Topical Gel', price: '$34.99', desc: '100ml - External Use' },
              { name: 'Nasal Spray', price: '$29.99', desc: '30ml - Fine Mist' },
            ].map((product, i) => (
              <button
                key={i}
                onClick={() => onNavigate('products')}
                className="group holographic-card p-6 rounded-xl hover:scale-[1.02] transition-all duration-300 text-left"
              >
                <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                  </svg>
                </div>
                <h3 className="font-orbitron text-lg font-semibold mb-2 group-hover:text-primary transition-colors">
                  {product.name}
                </h3>
                <p className="text-sm text-muted-foreground mb-3">{product.desc}</p>
                <p className="text-xl font-bold text-primary">{product.price}</p>
              </button>
            ))}
          </div>

          <div className="text-center mt-10">
            <button
              onClick={() => onNavigate('products')}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl btn-holographic font-semibold"
            >
              View All Products
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </button>
          </div>
        </div>
      </section>

      {/* Research Hub Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/30 mb-6">
                <svg className="w-4 h-4 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span className="text-sm font-medium text-accent">PubMed Research Database</span>
              </div>
              <h2 className="font-orbitron text-3xl sm:text-4xl font-bold mb-6">
                Explore the <span className="text-accent">Science</span>
              </h2>
              <p className="text-muted-foreground mb-8 leading-relaxed">
                Access peer-reviewed research on silver nanoparticles from PubMed.
                Our database includes studies on viral, bacterial, parasitic, and fungal pathogens.
                Search by disease, pathogen, or health condition.
              </p>

              <div className="grid grid-cols-2 gap-4 mb-8">
                {[
                  { label: 'Viral', count: 'COVID-19, HIV, Ebola, Influenza' },
                  { label: 'Bacterial', count: 'MRSA, E. coli, Pseudomonas' },
                  { label: 'Parasitic', count: 'Malaria, Giardia, Toxoplasma' },
                  { label: 'Fungal', count: 'Candida, Aspergillus' },
                ].map((item, i) => (
                  <div key={i} className="p-4 rounded-lg bg-muted/50 border border-border/50">
                    <p className="text-sm font-medium text-primary mb-1">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.count}</p>
                  </div>
                ))}
              </div>

              <button
                onClick={() => onNavigate('research')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-accent/10 border border-accent/30 text-accent hover:bg-accent/20 transition-colors font-semibold"
              >
                Search Research Database
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            </div>

            <div className="relative">
              <div className="aspect-video rounded-2xl bg-gradient-to-br from-accent/20 to-primary/20 p-8 flex flex-col justify-center">
                <div className="space-y-4">
                  {[
                    { title: 'SARS-CoV-2 inhibition study', year: '2024' },
                    { title: 'MRSA antimicrobial activity', year: '2023' },
                    { title: 'Wound healing mechanisms', year: '2023' },
                    { title: 'Biofilm disruption study', year: '2024' },
                  ].map((study, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-background/80">
                      <div className="w-3 h-3 rounded-full bg-green-400" />
                      <span className="text-sm font-mono">{study.title}</span>
                      <span className="ml-auto text-xs text-muted-foreground">{study.year}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Certifications & Trust */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-orbitron text-3xl font-bold mb-4">Trusted Quality Standards</h2>
            <p className="text-muted-foreground">Manufactured under strict regulatory compliance</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: 'GMP Certified', desc: 'Good Manufacturing Practice' },
              { label: 'Lab Tested', desc: 'Third-Party Verified' },
              { label: 'ISO 9001', desc: 'Quality Management' },
              { label: 'Made in Canada', desc: 'Canadian Facility' },
            ].map((cert, i) => (
              <div key={i} className="text-center">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <h4 className="font-orbitron font-semibold mb-1">{cert.label}</h4>
                <p className="text-sm text-muted-foreground">{cert.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Partner Programs */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-orbitron text-3xl font-bold mb-4">Partner With Us</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Join our network of distributors and affiliates across Canada and beyond
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <button
              onClick={() => onNavigate('about')}
              className="group holographic-card p-8 rounded-xl hover:scale-[1.02] transition-all text-left"
            >
              <div className="w-16 h-16 rounded-xl bg-primary/20 flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h3 className="font-orbitron text-xl font-semibold mb-3">Become a Distributor</h3>
              <p className="text-muted-foreground mb-6">
                Bulk pricing, exclusive territory rights, marketing materials, and distributor forum access.
                Perfect for retailers, clinics, and wellness centers.
              </p>
              <span className="inline-flex items-center text-primary font-semibold">
                Apply Now
                <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </span>
            </button>

            <button
              onClick={() => onNavigate('about')}
              className="group holographic-card p-8 rounded-xl hover:scale-[1.02] transition-all text-left"
            >
              <div className="w-16 h-16 rounded-xl bg-accent/20 flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <h3 className="font-orbitron text-xl font-semibold mb-3">Become an Affiliate</h3>
              <p className="text-muted-foreground mb-6">
                Earn commissions by referring customers. Get your unique referral link,
                track clicks and conversions, and receive payouts via PayPal or crypto.
              </p>
              <span className="inline-flex items-center text-accent font-semibold">
                Apply Now
                <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
