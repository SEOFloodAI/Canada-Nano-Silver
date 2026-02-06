import React from 'react';

interface FooterProps {
  onNavigate: (page: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="border-t border-border/50 bg-card/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          <div>
            <h4 className="font-orbitron text-sm font-semibold text-primary mb-4">Products</h4>
            <ul className="space-y-2">
              {['10ppm Solution', '20ppm Solution', 'Topical Gel', 'Nasal Spray', 'Research Kits'].map(item => (
                <li key={item}>
                  <button onClick={() => onNavigate('products')} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-orbitron text-sm font-semibold text-primary mb-4">Research</h4>
            <ul className="space-y-2">
              {['PubMed Portal', 'Disease Library', 'Wellness Study', 'Publications'].map(item => (
                <li key={item}>
                  <button onClick={() => onNavigate('research')} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-orbitron text-sm font-semibold text-primary mb-4">Partners</h4>
            <ul className="space-y-2">
              {['Become a Distributor', 'Affiliate Program', 'Bulk Orders', 'Partner Portal'].map(item => (
                <li key={item}>
                  <button onClick={() => onNavigate('about')} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-orbitron text-sm font-semibold text-primary mb-4">Company</h4>
            <ul className="space-y-2">
              {['About Us', 'Quality Standards', 'Contact', 'Privacy Policy'].map(item => (
                <li key={item}>
                  <button onClick={() => onNavigate('about')} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-border/50 pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <svg className="w-5 h-5 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <span className="font-orbitron text-xs text-muted-foreground">
                Canada Nano Silver AI Marketing Hub
              </span>
            </div>
            <p className="text-xs text-muted-foreground text-center">
              Products sold for research purposes only. Not intended to diagnose, treat, cure, or prevent any disease.
            </p>
            <p className="text-xs text-muted-foreground">
              &copy; {new Date().getFullYear()} Canada Nano Silver. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
