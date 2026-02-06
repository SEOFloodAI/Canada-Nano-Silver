import React, { useState } from 'react';
import { useWellnessStore, useAuthStore } from '@/store/appStore';

interface WellnessStudyProps {
  onNavigate: (page: string) => void;
}

export const WellnessStudyStats: React.FC<WellnessStudyProps> = ({ onNavigate }) => {
  const { getAggregatedStats, entries } = useWellnessStore();
  const stats = getAggregatedStats();

  const conditionColors = ['bg-cyan-400', 'bg-emerald-400', 'bg-violet-400', 'bg-amber-400', 'bg-rose-400', 'bg-blue-400'];
  const conditionEntries = Object.entries(stats.conditions).sort((a: any, b: any) => b[1] - a[1]);
  const productEntries = Object.entries(stats.products).sort((a: any, b: any) => b[1] - a[1]);
  const locationEntries = Object.entries(stats.locations).sort((a: any, b: any) => b[1] - a[1]);
  const maxCondCount = conditionEntries.length > 0 ? Math.max(...conditionEntries.map(([, v]) => v as number)) : 1;

  return (
    <div className="min-h-screen bg-background pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Disclaimer */}
        <div className="mb-8 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/30">
          <p className="text-sm text-yellow-200/80">
            This data is aggregated from voluntary, anonymized wellness study submissions.
            It does not constitute medical evidence or treatment recommendations.
            Always consult a qualified healthcare professional.
          </p>
        </div>

        <div className="text-center mb-12">
          <h1 className="font-orbitron text-3xl sm:text-4xl font-bold mb-4">
            Wellness Study <span className="text-accent">Statistics</span>
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Anonymized, aggregated results from voluntary customer wellness study participation.
          </p>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          <div className="holographic-card p-5 rounded-xl text-center">
            <p className="font-orbitron text-3xl font-bold text-primary">{stats.total}</p>
            <p className="text-sm text-muted-foreground">Total Submissions</p>
          </div>
          <div className="holographic-card p-5 rounded-xl text-center">
            <p className="font-orbitron text-3xl font-bold text-accent">{conditionEntries.length}</p>
            <p className="text-sm text-muted-foreground">Conditions Tracked</p>
          </div>
          <div className="holographic-card p-5 rounded-xl text-center">
            <p className="font-orbitron text-3xl font-bold text-primary">{productEntries.length}</p>
            <p className="text-sm text-muted-foreground">Products Used</p>
          </div>
          <div className="holographic-card p-5 rounded-xl text-center">
            <p className="font-orbitron text-3xl font-bold text-accent">{locationEntries.length}</p>
            <p className="text-sm text-muted-foreground">Regions</p>
          </div>
        </div>

        {stats.total === 0 ? (
          <div className="text-center py-16 holographic-card rounded-xl">
            <svg className="w-16 h-16 text-muted-foreground mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <h3 className="font-orbitron text-xl font-semibold mb-2">No Data Yet</h3>
            <p className="text-muted-foreground mb-6">
              The wellness study is collecting anonymized data from customer participants.
              Results will appear here as submissions are received.
            </p>
            <p className="text-sm text-muted-foreground">
              Customers can participate by signing in and visiting their dashboard.
            </p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Conditions Chart */}
            <div className="holographic-card p-6 rounded-xl">
              <h3 className="font-orbitron text-lg font-semibold mb-6">Conditions Reported</h3>
              <div className="space-y-3">
                {conditionEntries.slice(0, 10).map(([condition, count], i) => (
                  <div key={condition}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-foreground">{condition}</span>
                      <span className="text-muted-foreground">{count as number}</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted/50 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${conditionColors[i % conditionColors.length]} transition-all duration-500`}
                        style={{ width: `${((count as number) / maxCondCount) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Age Distribution */}
            <div className="holographic-card p-6 rounded-xl">
              <h3 className="font-orbitron text-lg font-semibold mb-6">Age Distribution</h3>
              <div className="flex items-end gap-4 h-48">
                {Object.entries(stats.ageGroups).map(([group, count], i) => {
                  const maxAge = Math.max(...Object.values(stats.ageGroups) as number[]) || 1;
                  const height = ((count as number) / maxAge) * 100;
                  return (
                    <div key={group} className="flex-1 flex flex-col items-center gap-2">
                      <span className="text-xs text-muted-foreground">{count as number}</span>
                      <div className="w-full rounded-t-lg bg-muted/30 relative" style={{ height: '100%' }}>
                        <div
                          className={`absolute bottom-0 left-0 right-0 rounded-t-lg transition-all duration-500 ${
                            ['bg-cyan-400', 'bg-emerald-400', 'bg-violet-400', 'bg-amber-400'][i]
                          }`}
                          style={{ height: `${Math.max(height, 5)}%` }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground">{group}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Products Used */}
            <div className="holographic-card p-6 rounded-xl">
              <h3 className="font-orbitron text-lg font-semibold mb-6">Products Used</h3>
              <div className="space-y-3">
                {productEntries.map(([product, count]) => (
                  <div key={product} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                    <span className="text-sm">{product}</span>
                    <span className="text-sm font-bold text-primary">{count as number}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Locations */}
            <div className="holographic-card p-6 rounded-xl">
              <h3 className="font-orbitron text-lg font-semibold mb-6">Geographic Distribution</h3>
              <div className="space-y-3">
                {locationEntries.map(([location, count]) => (
                  <div key={location} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                    <span className="text-sm">{location}</span>
                    <span className="text-sm font-bold text-accent">{count as number}</span>
                  </div>
                ))}
                {locationEntries.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">No location data yet.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Customer Wellness Form (only in customer dashboard)
export const WellnessForm: React.FC = () => {
  const { user } = useAuthStore();
  const { addEntry } = useWellnessStore();
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    productUsed: '',
    condition: '',
    symptoms: '',
    age: '',
    sex: '',
    location: '',
    name: '',
    anonymous: true,
    outcome: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent || !form.productUsed || !form.condition) return;

    addEntry({
      userId: user?.id || 'anonymous',
      productUsed: form.productUsed,
      condition: form.condition,
      symptoms: form.symptoms,
      age: form.age,
      sex: form.sex,
      location: form.location,
      name: form.anonymous ? 'Anonymous' : form.name,
      anonymous: form.anonymous,
      consentGiven: true,
      outcome: form.outcome,
    });

    setSubmitted(true);
    setForm({ productUsed: '', condition: '', symptoms: '', age: '', sex: '', location: '', name: '', anonymous: true, outcome: '' });
  };

  if (submitted) {
    return (
      <div className="holographic-card p-8 rounded-xl text-center">
        <svg className="w-16 h-16 text-accent mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h3 className="font-orbitron text-xl font-semibold mb-2">Thank You!</h3>
        <p className="text-muted-foreground mb-4">Your wellness study submission has been recorded anonymously.</p>
        <button onClick={() => setSubmitted(false)} className="px-4 py-2 rounded-lg btn-holographic text-sm font-semibold">
          Submit Another Entry
        </button>
      </div>
    );
  }

  return (
    <div className="holographic-card p-6 rounded-xl">
      <h3 className="font-orbitron text-lg font-semibold mb-2">Wellness Study Participation</h3>
      <p className="text-sm text-muted-foreground mb-6">
        Share your experience with Canada Nano Silver products. All data is anonymized by default.
      </p>

      {/* Consent */}
      <div className="mb-6 p-4 rounded-lg bg-accent/10 border border-accent/30">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={consent}
            onChange={e => setConsent(e.target.checked)}
            className="mt-1 w-4 h-4 rounded border-primary/50 bg-input text-primary focus:ring-primary"
          />
          <span className="text-sm text-foreground">
            I consent to sharing my anonymized wellness data for research purposes. I understand this data will be aggregated
            and displayed publicly without identifying information. I can withdraw at any time.
          </span>
        </label>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Product Used *</label>
            <select
              value={form.productUsed}
              onChange={e => setForm({ ...form, productUsed: e.target.value })}
              className="w-full px-3 py-2 rounded-lg input-holographic text-sm bg-input focus:outline-none"
              required
            >
              <option value="">Select product...</option>
              <option value="10ppm Solution">10ppm Solution</option>
              <option value="20ppm Solution">20ppm Solution</option>
              <option value="50ppm Solution">50ppm Solution</option>
              <option value="Topical Gel">Topical Gel</option>
              <option value="Nasal Spray">Nasal Spray</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Condition Treated *</label>
            <input
              type="text"
              value={form.condition}
              onChange={e => setForm({ ...form, condition: e.target.value })}
              placeholder="e.g., skin burn, infection..."
              className="w-full px-3 py-2 rounded-lg input-holographic text-sm bg-input focus:outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Symptoms</label>
            <input
              type="text"
              value={form.symptoms}
              onChange={e => setForm({ ...form, symptoms: e.target.value })}
              placeholder="Describe symptoms..."
              className="w-full px-3 py-2 rounded-lg input-holographic text-sm bg-input focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Outcome</label>
            <select
              value={form.outcome}
              onChange={e => setForm({ ...form, outcome: e.target.value })}
              className="w-full px-3 py-2 rounded-lg input-holographic text-sm bg-input focus:outline-none"
            >
              <option value="">Select outcome...</option>
              <option value="Improved">Improved</option>
              <option value="No Change">No Change</option>
              <option value="Worsened">Worsened</option>
              <option value="Ongoing">Still Ongoing</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Age</label>
            <input type="number" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} placeholder="Age" className="w-full px-3 py-2 rounded-lg input-holographic text-sm bg-input focus:outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Sex</label>
            <select value={form.sex} onChange={e => setForm({ ...form, sex: e.target.value })} className="w-full px-3 py-2 rounded-lg input-holographic text-sm bg-input focus:outline-none">
              <option value="">Prefer not to say</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Area / Location</label>
            <input type="text" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="e.g., Ontario, Canada" className="w-full px-3 py-2 rounded-lg input-holographic text-sm bg-input focus:outline-none" />
          </div>
          <div>
            <label className="flex items-center gap-2 mt-6">
              <input type="checkbox" checked={form.anonymous} onChange={e => setForm({ ...form, anonymous: e.target.checked })} className="w-4 h-4 rounded" />
              <span className="text-sm">Submit anonymously</span>
            </label>
            {!form.anonymous && (
              <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your name (optional)" className="w-full mt-2 px-3 py-2 rounded-lg input-holographic text-sm bg-input focus:outline-none" />
            )}
          </div>
        </div>
        <button
          type="submit"
          disabled={!consent || !form.productUsed || !form.condition}
          className="w-full py-3 rounded-lg btn-holographic font-semibold disabled:opacity-50"
        >
          Submit Wellness Entry
        </button>
      </form>
    </div>
  );
};
