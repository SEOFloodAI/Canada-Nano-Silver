import React, { useState } from 'react';
import { useAuthStore, useCartStore } from '@/store/appStore';

interface NavigationProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  onLoginClick: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({ currentPage, onNavigate, onLoginClick }) => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { cart } = useCartStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'products', label: 'Products' },
    { id: 'research', label: 'Research' },
    { id: 'wellness-stats', label: 'Wellness Study' },
    { id: 'about', label: 'About' },
  ];

  const getDashboardLink = () => {
    if (!user) return null;
    switch (user.role) {
      case 'superadmin': return { id: 'admin-dashboard', label: 'Admin Dashboard' };
      case 'affiliate': return { id: 'affiliate-dashboard', label: 'Affiliate Dashboard' };
      case 'distributor': return { id: 'distributor-dashboard', label: 'Distributor Dashboard' };
      case 'customer': return { id: 'customer-dashboard', label: 'My Dashboard' };
      default: return null;
    }
  };

  const dashLink = getDashboardLink();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button onClick={() => onNavigate('home')} className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <svg className="w-6 h-6 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <span className="font-orbitron text-sm font-bold text-primary hidden sm:block">CANADA NANO SILVER</span>
              <span className="font-orbitron text-[10px] text-muted-foreground hidden sm:block">AI MARKETING HUB</span>
            </div>
          </button>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-1">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  currentPage === item.id
                    ? 'text-primary bg-primary/10'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
              >
                {item.label}
              </button>
            ))}
            {dashLink && (
              <button
                onClick={() => onNavigate(dashLink.id)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  currentPage === dashLink.id
                    ? 'text-primary bg-primary/10'
                    : 'text-accent hover:text-foreground hover:bg-muted/50'
                }`}
              >
                {dashLink.label}
              </button>
            )}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-3">
            {/* Cart */}
            <button
              onClick={() => onNavigate('cart')}
              className="relative p-2 rounded-lg hover:bg-muted/50 transition-colors"
            >
              <svg className="w-5 h-5 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
              </svg>
              {cart.items.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">
                  {cart.items.reduce((s, i) => s + i.quantity, 0)}
                </span>
              )}
            </button>

            {/* Auth */}
            {isAuthenticated && user ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/30 hover:bg-primary/20 transition-colors"
                >
                  <div className="w-6 h-6 rounded-full bg-primary/30 flex items-center justify-center">
                    <span className="text-xs font-bold text-primary">{user.name[0]}</span>
                  </div>
                  <span className="text-sm font-medium hidden sm:block">{user.name}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/20 text-primary font-orbitron hidden sm:block">
                    {user.role}
                  </span>
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 rounded-xl glass border border-primary/20 py-2 shadow-xl">
                    {dashLink && (
                      <button
                        onClick={() => { onNavigate(dashLink.id); setUserMenuOpen(false); }}
                        className="w-full text-left px-4 py-2 text-sm hover:bg-primary/10 transition-colors"
                      >
                        {dashLink.label}
                      </button>
                    )}
                    <button
                      onClick={() => { logout(); setUserMenuOpen(false); }}
                      className="w-full text-left px-4 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                    >
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={onLoginClick}
                className="px-4 py-2 rounded-lg btn-holographic text-sm font-semibold"
              >
                Sign In
              </button>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-muted/50"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden pb-4 border-t border-border/50 mt-2 pt-4">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => { onNavigate(item.id); setMobileMenuOpen(false); }}
                className={`block w-full text-left px-4 py-2 rounded-lg text-sm ${
                  currentPage === item.id ? 'text-primary bg-primary/10' : 'text-muted-foreground'
                }`}
              >
                {item.label}
              </button>
            ))}
            {dashLink && (
              <button
                onClick={() => { onNavigate(dashLink.id); setMobileMenuOpen(false); }}
                className="block w-full text-left px-4 py-2 rounded-lg text-sm text-accent"
              >
                {dashLink.label}
              </button>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};
