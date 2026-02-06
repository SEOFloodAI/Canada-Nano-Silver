import React, { useState } from 'react';
import { useAuthStore, useContentStore, useWellnessStore, useCartStore, useProductStore } from '@/store/appStore';
import { puterAIChat, isPuterAvailable, AI_MODELS, puterStorage } from '@/lib/puter';
import { DashboardAgent } from './DashboardAgent';
import { WellnessForm } from './WellnessStudy';

// Shared Dashboard Shell
const DashboardShell: React.FC<{ title: string; subtitle: string; children: React.ReactNode; onNavigate: (p: string) => void }> = ({ title, subtitle, children, onNavigate }) => {
  const { user, logout } = useAuthStore();
  return (
    <div className="min-h-screen bg-background pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-orbitron text-2xl sm:text-3xl font-bold">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">{title}</span>
            </h1>
            <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium">{user?.name}</p>
              <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
            </div>
            <button onClick={() => { logout(); onNavigate('home'); }} className="px-3 py-1.5 rounded-lg bg-destructive/10 text-destructive text-sm hover:bg-destructive/20 transition-colors">
              Sign Out
            </button>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
};

// ==================== SUPERADMIN DASHBOARD ====================
export const AdminDashboard: React.FC<{ onNavigate: (p: string) => void }> = ({ onNavigate }) => {
  const { items } = useContentStore();
  const { entries } = useWellnessStore();
  const { products } = useProductStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'agent' | 'files' | 'users' | 'seo'>('overview');
  const [agentInput, setAgentInput] = useState('');
  const [agentMessages, setAgentMessages] = useState<Array<{ role: string; content: string }>>([]);
  const [agentLoading, setAgentLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState('gpt-4o-mini');
  const [fileList, setFileList] = useState<any[]>([]);
  const [fileLoading, setFileLoading] = useState(false);

  const adminSystemPrompt = `You are the Superadmin AI Assistant for Canada Nano Silver. You help with:
- Business reports (finance, taxes, audits - use mock/estimated data)
- SEO analysis and improvement suggestions
- Marketing strategy and promotional planning
- Content management and generation
- Site analytics interpretation
- Ranking strategies and implementation
NEVER mention "Silversol". Always refer to "Canada Nano Silver products".
Be professional, data-driven, and actionable in your responses.`;

  const handleAgentChat = async () => {
    if (!agentInput.trim() || agentLoading) return;
    const msg = agentInput.trim();
    setAgentMessages(prev => [...prev, { role: 'user', content: msg }]);
    setAgentInput('');
    setAgentLoading(true);
    try {
      const response = isPuterAvailable()
        ? await puterAIChat(msg, selectedModel, adminSystemPrompt)
        : getAdminFallback(msg);
      setAgentMessages(prev => [...prev, { role: 'assistant', content: response }]);
    } catch {
      setAgentMessages(prev => [...prev, { role: 'assistant', content: 'Error processing request.' }]);
    }
    setAgentLoading(false);
  };

  const loadFiles = async () => {
    setFileLoading(true);
    try {
      const files = await puterStorage.list('/canadananosilver');
      setFileList(files);
    } catch { setFileList([]); }
    setFileLoading(false);
  };

  const users = JSON.parse(localStorage.getItem('cns_users') || '[]');

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'agent', label: 'AI Assistant' },
    { id: 'files', label: 'File Manager' },
    { id: 'users', label: 'Users' },
    { id: 'seo', label: 'SEO & Analytics' },
  ];

  return (
    <DashboardShell title="Superadmin Dashboard" subtitle="Full access to all platform features" onNavigate={onNavigate}>
      {/* Tabs */}
      <div className="flex flex-wrap gap-1 mb-6 p-1 rounded-lg bg-muted/30">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === tab.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === 'overview' && (
        <div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Total Users', value: users.length, color: 'primary' },
              { label: 'Products', value: products.length, color: 'accent' },
              { label: 'Content Items', value: items.length, color: 'primary' },
              { label: 'Wellness Entries', value: entries.length, color: 'accent' },
            ].map((stat, i) => (
              <div key={i} className="holographic-card p-5 rounded-xl">
                <p className={`font-orbitron text-3xl font-bold text-${stat.color}`}>{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="holographic-card p-6 rounded-xl">
              <h3 className="font-orbitron text-lg font-semibold mb-4">Revenue Overview (Mock)</h3>
              <div className="space-y-3">
                {[
                  { month: 'January 2026', revenue: '$12,450', orders: 89 },
                  { month: 'December 2025', revenue: '$15,230', orders: 112 },
                  { month: 'November 2025', revenue: '$11,890', orders: 78 },
                  { month: 'October 2025', revenue: '$9,670', orders: 65 },
                ].map((row, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                    <span className="text-sm">{row.month}</span>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-muted-foreground">{row.orders} orders</span>
                      <span className="text-sm font-bold text-primary">{row.revenue}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="holographic-card p-6 rounded-xl">
              <h3 className="font-orbitron text-lg font-semibold mb-4">Recent Users</h3>
              <div className="space-y-3">
                {users.slice(0, 6).map((u: any, i: number) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                        <span className="text-xs font-bold text-primary">{u.name?.[0] || '?'}</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium">{u.name}</p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </div>
                    </div>
                    <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary capitalize">{u.role}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Assistant */}
      {activeTab === 'agent' && (
        <div>
          <div className="mb-4 flex items-center gap-2">
            <label className="text-xs text-muted-foreground">Model:</label>
            <select value={selectedModel} onChange={e => setSelectedModel(e.target.value)}
              className="px-3 py-1 rounded-lg input-holographic text-xs bg-input focus:outline-none">
              {AI_MODELS.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
          <div className="holographic-card rounded-xl overflow-hidden">
            <div className="p-3 border-b border-border/50 bg-primary/5">
              <p className="font-orbitron text-xs font-semibold text-primary">Superadmin AI Assistant</p>
              <p className="text-[10px] text-muted-foreground">Business reports, SEO analysis, marketing strategy</p>
            </div>
            <div className="h-96 overflow-y-auto p-4 space-y-3">
              {agentMessages.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-muted-foreground text-sm mb-4">Ask me about business reports, SEO, marketing, or analytics.</p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {['Generate Q1 financial report', 'SEO improvement suggestions', 'Marketing campaign ideas', 'Analyze site performance'].map(q => (
                      <button key={q} onClick={() => { setAgentInput(q); }} className="px-3 py-1.5 rounded-lg bg-muted/50 text-xs hover:bg-muted transition-colors">{q}</button>
                    ))}
                  </div>
                </div>
              )}
              {agentMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] px-3 py-2 rounded-xl text-sm ${msg.role === 'user' ? 'bg-primary/20 border border-primary/30' : 'bg-muted/50 border border-border/50'}`}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              ))}
              {agentLoading && <div className="flex gap-1 px-4 py-3"><span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" /><span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '0.1s' }} /><span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '0.2s' }} /></div>}
            </div>
            <div className="p-3 border-t border-border/50 flex gap-2">
              <input type="text" value={agentInput} onChange={e => setAgentInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAgentChat()} placeholder="Ask your admin assistant..." className="flex-1 px-3 py-2 rounded-lg input-holographic text-sm bg-input focus:outline-none" />
              <button onClick={handleAgentChat} disabled={agentLoading} className="px-4 py-2 rounded-lg btn-holographic text-sm font-semibold disabled:opacity-50">Send</button>
            </div>
          </div>
        </div>
      )}

      {/* File Manager */}
      {activeTab === 'files' && (
        <div className="holographic-card p-6 rounded-xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-orbitron text-lg font-semibold">Puter File Manager</h3>
            <button onClick={loadFiles} disabled={fileLoading} className="px-4 py-2 rounded-lg btn-holographic text-sm font-semibold disabled:opacity-50">
              {fileLoading ? 'Loading...' : 'Refresh Files'}
            </button>
          </div>
          {!isPuterAvailable() ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-muted-foreground mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
              </svg>
              <p className="text-muted-foreground mb-2">Puter.js File Manager</p>
              <p className="text-xs text-muted-foreground">Connect to Puter.js to access cloud file management. Files are stored securely in your Puter cloud drive.</p>
            </div>
          ) : fileList.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No files found. Upload files or generate content to populate your cloud storage.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {fileList.map((file: any, i: number) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span className="text-sm">{file.name || 'Unknown file'}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Users */}
      {activeTab === 'users' && (
        <div className="holographic-card p-6 rounded-xl">
          <h3 className="font-orbitron text-lg font-semibold mb-6">User Management</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border/50">
                  <th className="text-left py-3 px-4 text-xs font-orbitron text-primary uppercase">Name</th>
                  <th className="text-left py-3 px-4 text-xs font-orbitron text-primary uppercase">Email</th>
                  <th className="text-left py-3 px-4 text-xs font-orbitron text-primary uppercase">Role</th>
                  <th className="text-left py-3 px-4 text-xs font-orbitron text-primary uppercase">Status</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u: any, i: number) => (
                  <tr key={i} className="border-b border-border/30 hover:bg-primary/5">
                    <td className="py-3 px-4 text-sm">{u.name}</td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">{u.email}</td>
                    <td className="py-3 px-4"><span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary capitalize">{u.role}</span></td>
                    <td className="py-3 px-4"><span className="text-xs px-2 py-1 rounded-full bg-accent/10 text-accent">{u.membershipStatus}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SEO & Analytics */}
      {activeTab === 'seo' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="holographic-card p-6 rounded-xl">
            <h3 className="font-orbitron text-lg font-semibold mb-4">SEO Score (Estimated)</h3>
            <div className="space-y-4">
              {[
                { label: 'Meta Tags', score: 85, color: 'bg-green-400' },
                { label: 'Page Speed', score: 72, color: 'bg-yellow-400' },
                { label: 'Mobile Friendly', score: 95, color: 'bg-green-400' },
                { label: 'Content Quality', score: 88, color: 'bg-green-400' },
                { label: 'Backlinks', score: 45, color: 'bg-red-400' },
              ].map((item, i) => (
                <div key={i}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{item.label}</span>
                    <span className="font-bold">{item.score}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted/50">
                    <div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.score}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="holographic-card p-6 rounded-xl">
            <h3 className="font-orbitron text-lg font-semibold mb-4">Traffic Overview (Mock)</h3>
            <div className="space-y-3">
              {[
                { label: 'Page Views (30d)', value: '12,450' },
                { label: 'Unique Visitors', value: '3,280' },
                { label: 'Avg. Session Duration', value: '4m 32s' },
                { label: 'Bounce Rate', value: '38.2%' },
                { label: 'Top Page', value: '/research' },
                { label: 'Top Referrer', value: 'Google Search' },
              ].map((item, i) => (
                <div key={i} className="flex justify-between p-3 rounded-lg bg-muted/30">
                  <span className="text-sm text-muted-foreground">{item.label}</span>
                  <span className="text-sm font-semibold text-primary">{item.value}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              Add Google Analytics script to index.html for real tracking data.
            </p>
          </div>
        </div>
      )}
    </DashboardShell>
  );
};

// ==================== AFFILIATE DASHBOARD ====================
export const AffiliateDashboard: React.FC<{ onNavigate: (p: string) => void }> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'agent' | 'files'>('overview');

  return (
    <DashboardShell title="Affiliate Dashboard" subtitle="Marketing tools and content generation" onNavigate={onNavigate}>
      <div className="flex gap-1 mb-6 p-1 rounded-lg bg-muted/30">
        {['overview', 'agent', 'files'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab as any)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all capitalize ${activeTab === tab ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>
            {tab === 'agent' ? 'AI Tools' : tab === 'files' ? 'File Manager' : tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Referral Clicks', value: '1,234' },
              { label: 'Conversions', value: '89' },
              { label: 'Commission', value: '$445.50' },
              { label: 'Conversion Rate', value: '7.2%' },
            ].map((s, i) => (
              <div key={i} className="holographic-card p-5 rounded-xl text-center">
                <p className="font-orbitron text-2xl font-bold text-primary">{s.value}</p>
                <p className="text-sm text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
          <div className="holographic-card p-6 rounded-xl mb-6">
            <h3 className="font-orbitron text-lg font-semibold mb-4">Your Referral Link</h3>
            <div className="flex gap-2">
              <input type="text" readOnly value="https://canadananosilver.com/?ref=affiliate-001" className="flex-1 px-3 py-2 rounded-lg input-holographic text-sm bg-input" />
              <button onClick={() => navigator.clipboard.writeText('https://canadananosilver.com/?ref=affiliate-001')} className="px-4 py-2 rounded-lg btn-holographic text-sm font-semibold">Copy</button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'agent' && <DashboardAgent role="affiliate" />}

      {activeTab === 'files' && (
        <div className="holographic-card p-6 rounded-xl text-center">
          <svg className="w-16 h-16 text-muted-foreground mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
          <p className="text-muted-foreground mb-2">Puter Cloud File Manager</p>
          <p className="text-xs text-muted-foreground">Upload marketing materials, export content, and manage your files via Puter.js cloud storage.</p>
        </div>
      )}
    </DashboardShell>
  );
};

// ==================== DISTRIBUTOR DASHBOARD ====================
export const DistributorDashboard: React.FC<{ onNavigate: (p: string) => void }> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'agent' | 'orders'>('overview');

  return (
    <DashboardShell title="Distributor Dashboard" subtitle="Sales management and distribution tools" onNavigate={onNavigate}>
      <div className="flex gap-1 mb-6 p-1 rounded-lg bg-muted/30">
        {['overview', 'agent', 'orders'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab as any)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all capitalize ${activeTab === tab ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>
            {tab === 'agent' ? 'AI Tools' : tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Total Orders', value: '156' },
              { label: 'Revenue', value: '$23,450' },
              { label: 'Active Clients', value: '42' },
              { label: 'Territory', value: 'Ontario' },
            ].map((s, i) => (
              <div key={i} className="holographic-card p-5 rounded-xl text-center">
                <p className="font-orbitron text-2xl font-bold text-primary">{s.value}</p>
                <p className="text-sm text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
          <div className="holographic-card p-6 rounded-xl">
            <h3 className="font-orbitron text-lg font-semibold mb-4">Recent Orders</h3>
            <div className="space-y-3">
              {[
                { id: '#ORD-2456', client: 'Wellness Clinic Toronto', amount: '$1,250', status: 'Shipped' },
                { id: '#ORD-2455', client: 'Natural Health Store', amount: '$890', status: 'Processing' },
                { id: '#ORD-2454', client: 'Dr. Smith Office', amount: '$2,100', status: 'Delivered' },
              ].map((order, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                  <div>
                    <p className="text-sm font-medium">{order.id}</p>
                    <p className="text-xs text-muted-foreground">{order.client}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-primary">{order.amount}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${order.status === 'Delivered' ? 'bg-green-500/20 text-green-400' : order.status === 'Shipped' ? 'bg-blue-500/20 text-blue-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{order.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'agent' && <DashboardAgent role="distributor" />}

      {activeTab === 'orders' && (
        <div className="holographic-card p-6 rounded-xl">
          <h3 className="font-orbitron text-lg font-semibold mb-4">Bulk Order Form</h3>
          <p className="text-sm text-muted-foreground mb-6">Contact your account manager for bulk pricing and territory-specific orders.</p>
          <div className="grid sm:grid-cols-2 gap-4">
            <input placeholder="Product" className="px-3 py-2 rounded-lg input-holographic text-sm bg-input focus:outline-none" />
            <input placeholder="Quantity" type="number" className="px-3 py-2 rounded-lg input-holographic text-sm bg-input focus:outline-none" />
            <input placeholder="Delivery Address" className="px-3 py-2 rounded-lg input-holographic text-sm bg-input focus:outline-none sm:col-span-2" />
            <textarea placeholder="Notes" rows={3} className="px-3 py-2 rounded-lg input-holographic text-sm bg-input focus:outline-none resize-none sm:col-span-2" />
          </div>
          <button className="mt-4 px-6 py-2 rounded-lg btn-holographic font-semibold text-sm">Submit Order Request</button>
        </div>
      )}
    </DashboardShell>
  );
};

// ==================== CUSTOMER DASHBOARD ====================
export const CustomerDashboard: React.FC<{ onNavigate: (p: string) => void }> = ({ onNavigate }) => {
  const { cart } = useCartStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'wellness' | 'orders'>('overview');

  return (
    <DashboardShell title="My Dashboard" subtitle="Your account, orders, and wellness study" onNavigate={onNavigate}>
      <div className="flex gap-1 mb-6 p-1 rounded-lg bg-muted/30">
        {['overview', 'wellness', 'orders'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab as any)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all capitalize ${activeTab === tab ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>
            {tab === 'wellness' ? 'Wellness Study' : tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="holographic-card p-6 rounded-xl">
            <h3 className="font-orbitron text-lg font-semibold mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button onClick={() => onNavigate('products')} className="w-full p-3 rounded-lg bg-muted/30 hover:bg-muted/50 text-left transition-colors flex items-center gap-3">
                <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                <span className="text-sm">Browse Products</span>
              </button>
              <button onClick={() => onNavigate('research')} className="w-full p-3 rounded-lg bg-muted/30 hover:bg-muted/50 text-left transition-colors flex items-center gap-3">
                <svg className="w-5 h-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                <span className="text-sm">Research Portal</span>
              </button>
              <button onClick={() => setActiveTab('wellness')} className="w-full p-3 rounded-lg bg-muted/30 hover:bg-muted/50 text-left transition-colors flex items-center gap-3">
                <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                <span className="text-sm">Participate in Wellness Study</span>
              </button>
            </div>
          </div>
          <div className="holographic-card p-6 rounded-xl">
            <h3 className="font-orbitron text-lg font-semibold mb-4">Cart Summary</h3>
            {cart.items.length === 0 ? (
              <p className="text-sm text-muted-foreground">Your cart is empty.</p>
            ) : (
              <div className="space-y-2">
                {cart.items.map(item => (
                  <div key={item.product.id} className="flex justify-between text-sm p-2 rounded bg-muted/30">
                    <span>{item.product.name} x{item.quantity}</span>
                    <span className="text-primary">${(item.product.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
                <div className="pt-2 border-t border-border/50 flex justify-between font-bold">
                  <span>Total</span>
                  <span className="text-primary">${cart.total.toFixed(2)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'wellness' && <WellnessForm />}

      {activeTab === 'orders' && (
        <div className="holographic-card p-6 rounded-xl text-center">
          <p className="text-muted-foreground">No order history yet. Browse our products to get started.</p>
          <button onClick={() => onNavigate('products')} className="mt-4 px-6 py-2 rounded-lg btn-holographic font-semibold text-sm">Shop Now</button>
        </div>
      )}
    </DashboardShell>
  );
};

function getAdminFallback(q: string): string {
  const ql = q.toLowerCase();
  if (ql.includes('report') || ql.includes('finance')) {
    return `**Q1 2026 Financial Summary (Mock Data)**\n\n- Total Revenue: $47,230\n- Operating Costs: $18,900\n- Net Profit: $28,330\n- Growth Rate: +15.2% QoQ\n- Top Product: 20ppm Enhanced Solution ($18,450)\n- Affiliate Commissions Paid: $3,200\n- Distributor Orders: 234\n\nRecommendation: Focus on 20ppm product marketing and expand distributor network in Western Canada.`;
  }
  if (ql.includes('seo')) {
    return `**SEO Improvement Recommendations:**\n\n1. Add structured data (Schema.org) for products\n2. Optimize meta descriptions for research pages\n3. Create more long-tail keyword content around "nano silver research"\n4. Build backlinks from health/science publications\n5. Improve page load speed (compress images)\n6. Add FAQ schema for common questions\n7. Create a blog section with regular research updates`;
  }
  return `I'm your Superadmin AI Assistant. I can help with:\n- Financial reports and analysis\n- SEO recommendations\n- Marketing strategy\n- Content generation\n- User management insights\n\nConnect Puter.js for full AI capabilities, or ask me specific questions about business operations.`;
}
