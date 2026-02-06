import React, { useState, useEffect } from 'react';
import { Navigation } from './Navigation';
import { Footer } from './Footer';
import { VisitorChatbot } from './VisitorChatbot';
import { LoginModal } from './LoginModal';
import { HomePage } from './HomePage';
import { ProductCatalog } from './ProductCatalog';
import { ResearchPortal } from './ResearchPortal';
import { WellnessStudyStats } from './WellnessStudy';
import { AboutPage } from './AboutPage';
import { CartPage } from './CartPage';
import { AdminDashboard, AffiliateDashboard, DistributorDashboard, CustomerDashboard } from './Dashboards';
import { useAuthStore, useProductStore } from '@/store/appStore';

const AppLayout: React.FC = () => {
  const [currentPage, setCurrentPage] = useState('home');
  const [loginOpen, setLoginOpen] = useState(false);
  const { user, isAuthenticated } = useAuthStore();
  const { fetchProducts } = useProductStore();

  useEffect(() => {
    fetchProducts();
  }, []);

  // Scroll to top on page change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  // Protect dashboard routes
  const navigate = (page: string) => {
    const protectedPages = ['admin-dashboard', 'affiliate-dashboard', 'distributor-dashboard', 'customer-dashboard'];
    if (protectedPages.includes(page) && !isAuthenticated) {
      setLoginOpen(true);
      return;
    }
    // Role-based access control
    if (page === 'admin-dashboard' && user?.role !== 'superadmin') {
      setCurrentPage('home');
      return;
    }
    if (page === 'affiliate-dashboard' && user?.role !== 'affiliate' && user?.role !== 'superadmin') {
      setCurrentPage('home');
      return;
    }
    if (page === 'distributor-dashboard' && user?.role !== 'distributor' && user?.role !== 'superadmin') {
      setCurrentPage('home');
      return;
    }
    if (page === 'customer-dashboard' && user?.role !== 'customer' && user?.role !== 'superadmin') {
      setCurrentPage('home');
      return;
    }
    setCurrentPage(page);
  };

  // Auto-redirect to dashboard after login
  useEffect(() => {
    if (isAuthenticated && user && loginOpen) {
      setLoginOpen(false);
      switch (user.role) {
        case 'superadmin': navigate('admin-dashboard'); break;
        case 'affiliate': navigate('affiliate-dashboard'); break;
        case 'distributor': navigate('distributor-dashboard'); break;
        case 'customer': navigate('customer-dashboard'); break;
      }
    }
  }, [isAuthenticated, user]);

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={navigate} />;
      case 'products':
        return <ProductCatalog />;
      case 'research':
        return <ResearchPortal onNavigate={navigate} />;
      case 'wellness-stats':
        return <WellnessStudyStats onNavigate={navigate} />;
      case 'about':
        return <AboutPage onNavigate={navigate} />;
      case 'cart':
        return <CartPage onNavigate={navigate} />;
      case 'admin-dashboard':
        return <AdminDashboard onNavigate={navigate} />;
      case 'affiliate-dashboard':
        return <AffiliateDashboard onNavigate={navigate} />;
      case 'distributor-dashboard':
        return <DistributorDashboard onNavigate={navigate} />;
      case 'customer-dashboard':
        return <CustomerDashboard onNavigate={navigate} />;
      default:
        return <HomePage onNavigate={navigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-rajdhani">
      {/* Navigation */}
      <Navigation
        currentPage={currentPage}
        onNavigate={navigate}
        onLoginClick={() => setLoginOpen(true)}
      />

      {/* Main Content */}
      <main>
        {renderPage()}
      </main>

      {/* Footer */}
      <Footer onNavigate={navigate} />

      {/* Floating Visitor Chatbot - visible on every page */}
      <VisitorChatbot currentPage={currentPage} />

      {/* Login Modal */}
      <LoginModal isOpen={loginOpen} onClose={() => setLoginOpen(false)} />
    </div>
  );
};

export default AppLayout;
