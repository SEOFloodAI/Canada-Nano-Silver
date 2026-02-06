import React, { useState } from 'react';
import { useResearchStore, diseaseLibrary } from '@/store/appStore';

interface ResearchPortalProps {
  onNavigate: (page: string) => void;
}

export const ResearchPortal: React.FC<ResearchPortalProps> = ({ onNavigate }) => {
  const { articles, isLoading, totalCount, searchQuery, searchArticles, searchByDisease, clearSearch } = useResearchStore();
  const [pubmedQuery, setPubmedQuery] = useState('');
  const [medQuery, setMedQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [medResults, setMedResults] = useState<any[]>([]);
  const [medLoading, setMedLoading] = useState(false);

  const categories = ['all', 'viral', 'bacterial', 'parasitic', 'fungal', 'other'];
  const filteredDiseases = activeCategory === 'all' ? diseaseLibrary : diseaseLibrary.filter(d => d.category === activeCategory);

  const handlePubmedSearch = () => {
    if (pubmedQuery.trim()) searchArticles(pubmedQuery.trim());
  };

  const handleMedSearch = async () => {
    if (!medQuery.trim()) return;
    setMedLoading(true);
    try {
      const url = `https://api.fda.gov/drug/label.json?search=openfda.brand_name:"${encodeURIComponent(medQuery)}"&limit=5`;
      const res = await fetch(url);
      const data = await res.json();
      setMedResults(data.results || []);
    } catch {
      // Fallback to PubMed search for medication
      try {
        const url = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(medQuery + ' side effects adverse')}&retmode=json&retmax=5`;
        const res = await fetch(url);
        const data = await res.json();
        const ids = data.esearchresult?.idlist || [];
        if (ids.length > 0) {
          const sumUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids.join(',')}&retmode=json`;
          const sumRes = await fetch(sumUrl);
          const sumData = await sumRes.json();
          setMedResults(ids.map((id: string) => ({
            type: 'pubmed',
            pmid: id,
            title: sumData.result?.[id]?.title || 'No title',
            source: sumData.result?.[id]?.source || '',
          })));
        }
      } catch { setMedResults([]); }
    }
    setMedLoading(false);
  };

  return (
    <div className="min-h-screen bg-background pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Disclaimer */}
        <div className="mb-8 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/30">
          <div className="flex gap-3">
            <svg className="w-6 h-6 text-yellow-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <p className="text-sm text-yellow-200/80">
              This portal provides indexed research summaries from PubMed for informational and research purposes only.
              The data presented does not constitute medical advice, claims of efficacy, or treatment recommendations.
              Canada Nano Silver products are sold for research purposes. Always consult a qualified healthcare professional for medical advice.
            </p>
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="font-orbitron text-3xl sm:text-4xl font-bold mb-4">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Scientific Research Portal</span>
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Access peer-reviewed research on silver nanoparticles from PubMed's database of biomedical literature.
          </p>
        </div>

        {/* Search Sections */}
        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          {/* PubMed Search */}
          <div className="holographic-card p-6 rounded-xl">
            <h3 className="font-orbitron text-lg font-semibold text-primary mb-4 flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              PubMed Nano Silver Research
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Search for peer-reviewed studies on silver nanoparticles and colloidal silver related to specific conditions.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={pubmedQuery}
                onChange={e => setPubmedQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handlePubmedSearch()}
                placeholder="e.g., wound healing, MRSA, biofilm..."
                className="flex-1 px-4 py-2.5 rounded-lg input-holographic text-sm bg-input focus:outline-none"
              />
              <button
                onClick={handlePubmedSearch}
                disabled={isLoading}
                className="px-4 py-2.5 rounded-lg btn-holographic font-semibold text-sm disabled:opacity-50"
              >
                {isLoading ? 'Searching...' : 'Search'}
              </button>
            </div>
          </div>

          {/* Medication Search */}
          <div className="holographic-card p-6 rounded-xl">
            <h3 className="font-orbitron text-lg font-semibold text-accent mb-4 flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
              Medication Info Search
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Search for information about your current medications to compare safety profiles and side effects.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={medQuery}
                onChange={e => setMedQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleMedSearch()}
                placeholder="e.g., Ibuprofen, Amoxicillin..."
                className="flex-1 px-4 py-2.5 rounded-lg input-holographic text-sm bg-input focus:outline-none"
              />
              <button
                onClick={handleMedSearch}
                disabled={medLoading}
                className="px-4 py-2.5 rounded-lg bg-accent/20 border border-accent/30 text-accent hover:bg-accent/30 font-semibold text-sm disabled:opacity-50"
              >
                {medLoading ? 'Searching...' : 'Search'}
              </button>
            </div>
          </div>
        </div>

        {/* Wellness Study Link */}
        <div className="text-center mb-12">
          <button
            onClick={() => onNavigate('wellness-stats')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-accent/10 border border-accent/30 text-accent hover:bg-accent/20 transition-colors font-semibold"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            View Wellness Study Statistics
          </button>
        </div>

        {/* Disease Library */}
        <div className="mb-12">
          <h3 className="font-orbitron text-xl font-semibold mb-6">Disease & Condition Library</h3>
          <div className="flex flex-wrap gap-2 mb-6">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all capitalize ${
                  activeCategory === cat
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filteredDiseases.map(disease => (
              <button
                key={disease.id}
                onClick={() => searchByDisease(disease.id)}
                className="holographic-card p-4 rounded-xl text-left hover:scale-[1.02] transition-all group"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className={`w-2 h-2 rounded-full ${
                    disease.category === 'viral' ? 'bg-red-400' :
                    disease.category === 'bacterial' ? 'bg-blue-400' :
                    disease.category === 'parasitic' ? 'bg-yellow-400' :
                    disease.category === 'fungal' ? 'bg-purple-400' : 'bg-green-400'
                  }`} />
                  <span className="text-xs text-muted-foreground capitalize">{disease.category}</span>
                </div>
                <h4 className="font-semibold text-sm group-hover:text-primary transition-colors">{disease.name}</h4>
                <p className="text-xs text-muted-foreground mt-1">{disease.description}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Search Results */}
        {searchQuery && (
          <div className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-orbitron text-xl font-semibold">
                Results for: <span className="text-primary">{searchQuery}</span>
                {totalCount > 0 && <span className="text-sm text-muted-foreground ml-2">({totalCount} found)</span>}
              </h3>
              <button onClick={clearSearch} className="text-sm text-muted-foreground hover:text-primary">Clear</button>
            </div>

            {isLoading ? (
              <div className="text-center py-12">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-muted-foreground">Searching PubMed database...</p>
              </div>
            ) : articles.length === 0 ? (
              <div className="text-center py-12 holographic-card rounded-xl">
                <p className="text-muted-foreground">No articles found. Try a different search term.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {articles.map(article => (
                  <div key={article.pmid} className="holographic-card p-5 rounded-xl">
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-primary hover:underline block mb-2"
                    >
                      {article.title}
                    </a>
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                      <span>{article.journal}</span>
                      <span>{article.publicationDate}</span>
                      {article.authors.length > 0 && (
                        <span>{article.authors.slice(0, 3).join(', ')}{article.authors.length > 3 ? ' et al.' : ''}</span>
                      )}
                    </div>
                    <div className="mt-2 flex gap-2">
                      <a
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs px-3 py-1 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                      >
                        View on PubMed
                      </a>
                      <span className="text-xs px-3 py-1 rounded-full bg-muted/50 text-muted-foreground">
                        PMID: {article.pmid}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Medication Results */}
        {medResults.length > 0 && (
          <div className="mb-12">
            <h3 className="font-orbitron text-xl font-semibold mb-6">Medication Information</h3>
            <div className="space-y-4">
              {medResults.map((result, i) => (
                <div key={i} className="holographic-card p-5 rounded-xl">
                  {result.type === 'pubmed' ? (
                    <>
                      <a href={`https://pubmed.ncbi.nlm.nih.gov/${result.pmid}/`} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent hover:underline">{result.title}</a>
                      <p className="text-xs text-muted-foreground mt-1">{result.source}</p>
                    </>
                  ) : (
                    <>
                      <h4 className="font-semibold text-accent">{result.openfda?.brand_name?.[0] || 'Medication'}</h4>
                      {result.warnings && <p className="text-sm text-muted-foreground mt-2 line-clamp-3">{result.warnings[0]?.substring(0, 300)}...</p>}
                      {result.adverse_reactions && <p className="text-sm text-muted-foreground mt-2 line-clamp-3">{result.adverse_reactions[0]?.substring(0, 300)}...</p>}
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
