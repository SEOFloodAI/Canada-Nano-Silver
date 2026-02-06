import React, { useState } from 'react';
import { puterAIChat, puterGenerateImage, isPuterAvailable, AI_MODELS } from '@/lib/puter';
import { useContentStore, useAuthStore } from '@/store/appStore';

export const DashboardAgent: React.FC<{ role: 'affiliate' | 'distributor' }> = ({ role }) => {
  const { user } = useAuthStore();
  const { items, addItem, deleteItem, searchItems } = useContentStore();
  const [activeTab, setActiveTab] = useState<'chat' | 'article' | 'graphics' | 'library' | 'batch'>('chat');
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<Array<{ role: string; content: string }>>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [articleTopic, setArticleTopic] = useState('');
  const [articleResult, setArticleResult] = useState('');
  const [imagePrompt, setImagePrompt] = useState('');
  const [imageResult, setImageResult] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModel, setSelectedModel] = useState('gpt-4o-mini');
  const [batchTopics, setBatchTopics] = useState('');
  const [batchResults, setBatchResults] = useState<string[]>([]);
  const [batchLoading, setBatchLoading] = useState(false);

  const systemPrompt = role === 'affiliate'
    ? `You are a marketing assistant for Canada Nano Silver affiliates. Help create compelling marketing content, social media posts, email campaigns, and promotional materials. Focus on nano silver technology benefits for research purposes. NEVER mention "Silversol" - always say "Canada Nano Silver products". Include disclaimers that products are for research purposes.`
    : `You are a sales and distribution assistant for Canada Nano Silver distributors. Help with sales strategies, territory management, bulk order planning, client outreach templates, and distribution logistics. NEVER mention "Silversol" - always say "Canada Nano Silver products".`;

  const myItems = items.filter(i => i.createdBy === user?.id);
  const filteredItems = searchQuery ? searchItems(searchQuery).filter(i => i.createdBy === user?.id) : myItems;

  const handleChat = async () => {
    if (!chatInput.trim() || isLoading) return;
    const userMsg = chatInput.trim();
    setChatMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setChatInput('');
    setIsLoading(true);

    try {
      const response = isPuterAvailable()
        ? await puterAIChat(userMsg, selectedModel, systemPrompt)
        : `I'd be happy to help with your ${role} tasks! Currently, the AI service requires Puter.js to be connected. Please ensure you're accessing this through a Puter-enabled environment for full AI capabilities.`;
      setChatMessages(prev => [...prev, { role: 'assistant', content: response }]);
    } catch {
      setChatMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, an error occurred. Please try again.' }]);
    }
    setIsLoading(false);
  };

  const generateArticle = async () => {
    if (!articleTopic.trim() || isLoading) return;
    setIsLoading(true);
    try {
      const prompt = `Write a professional marketing article about "${articleTopic}" related to Canada Nano Silver products and nano silver technology. Include: compelling headline, introduction, 3-4 key points with details, conclusion with call-to-action. Add a disclaimer that products are for research purposes. Do NOT mention "Silversol". Format in markdown.`;
      const result = isPuterAvailable()
        ? await puterAIChat(prompt, selectedModel, systemPrompt)
        : `# ${articleTopic}\n\nThis is a placeholder article. Connect Puter.js for AI-generated content.\n\n## Key Benefits\n\n- Canada Nano Silver products feature 3-5nm particle size\n- GMP-certified Canadian manufacturing\n- Third-party lab tested for purity\n\n*Products are sold for research purposes only.*`;
      setArticleResult(result);
      addItem({ type: 'article', title: articleTopic, content: result, createdBy: user?.id || '', tags: ['article', role] });
    } catch { setArticleResult('Error generating article. Please try again.'); }
    setIsLoading(false);
  };

  const generateImage = async () => {
    if (!imagePrompt.trim() || isLoading) return;
    setIsLoading(true);
    try {
      const result = await puterGenerateImage(`Professional marketing image for nano silver products: ${imagePrompt}. Clean, modern, scientific aesthetic.`);
      setImageResult(result);
      if (result) {
        addItem({ type: 'graphic', title: imagePrompt, content: result, imageUrl: result, createdBy: user?.id || '', tags: ['graphic', role] });
      }
    } catch { setImageResult(null); }
    setIsLoading(false);
  };

  const handleBatchGenerate = async () => {
    if (!batchTopics.trim()) return;
    setBatchLoading(true);
    const topics = batchTopics.split('\n').filter(t => t.trim());
    const results: string[] = [];

    for (const topic of topics.slice(0, 5)) {
      try {
        const prompt = `Write a short marketing article (200 words) about "${topic.trim()}" for Canada Nano Silver. Include a disclaimer. Do NOT mention "Silversol".`;
        const result = isPuterAvailable()
          ? await puterAIChat(prompt, selectedModel, systemPrompt)
          : `Article about ${topic.trim()}: Connect Puter.js for AI generation.`;
        results.push(result);
        addItem({ type: 'article', title: topic.trim(), content: result, createdBy: user?.id || '', tags: ['batch', 'article', role] });
      } catch { results.push(`Error generating: ${topic}`); }
    }

    setBatchResults(results);
    setBatchLoading(false);
  };

  const exportContent = (item: any) => {
    const blob = new Blob([item.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.title.replace(/\s+/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs = [
    { id: 'chat', label: 'AI Chat', icon: 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z' },
    { id: 'article', label: 'Article Gen', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
    { id: 'graphics', label: 'Graphics', icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' },
    { id: 'batch', label: 'Batch Gen', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
    { id: 'library', label: 'Library', icon: 'M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z' },
  ];

  return (
    <div>
      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-1 mb-6 p-1 rounded-lg bg-muted/30">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === tab.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} />
            </svg>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Model Selector */}
      <div className="mb-4 flex items-center gap-2">
        <label className="text-xs text-muted-foreground">AI Model:</label>
        <select
          value={selectedModel}
          onChange={e => setSelectedModel(e.target.value)}
          className="px-3 py-1 rounded-lg input-holographic text-xs bg-input focus:outline-none"
        >
          {AI_MODELS.map(m => (
            <option key={m.id} value={m.id}>{m.name} ({m.provider})</option>
          ))}
        </select>
      </div>

      {/* Chat Tab */}
      {activeTab === 'chat' && (
        <div className="holographic-card rounded-xl overflow-hidden">
          <div className="h-80 overflow-y-auto p-4 space-y-3">
            {chatMessages.length === 0 && (
              <p className="text-center text-muted-foreground text-sm py-8">
                Start a conversation with your AI {role} assistant...
              </p>
            )}
            {chatMessages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] px-3 py-2 rounded-xl text-sm ${
                  msg.role === 'user' ? 'bg-primary/20 border border-primary/30' : 'bg-muted/50 border border-border/50'
                }`}>
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-muted/50 px-4 py-3 rounded-xl flex gap-1">
                  <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '0.1s' }} />
                  <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '0.2s' }} />
                </div>
              </div>
            )}
          </div>
          <div className="p-3 border-t border-border/50 flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleChat()}
              placeholder={`Ask your ${role} assistant...`}
              className="flex-1 px-3 py-2 rounded-lg input-holographic text-sm bg-input focus:outline-none"
            />
            <button onClick={handleChat} disabled={isLoading} className="px-4 py-2 rounded-lg btn-holographic text-sm font-semibold disabled:opacity-50">
              Send
            </button>
          </div>
        </div>
      )}

      {/* Article Generator */}
      {activeTab === 'article' && (
        <div className="space-y-4">
          <div className="holographic-card p-6 rounded-xl">
            <h4 className="font-orbitron text-sm font-semibold mb-3">Generate Marketing Article</h4>
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={articleTopic}
                onChange={e => setArticleTopic(e.target.value)}
                placeholder="Article topic, e.g., 'Benefits of nano silver in wound care'"
                className="flex-1 px-3 py-2 rounded-lg input-holographic text-sm bg-input focus:outline-none"
              />
              <button onClick={generateArticle} disabled={isLoading} className="px-4 py-2 rounded-lg btn-holographic text-sm font-semibold disabled:opacity-50">
                {isLoading ? 'Generating...' : 'Generate'}
              </button>
            </div>
            {articleResult && (
              <div className="p-4 rounded-lg bg-muted/30 max-h-96 overflow-y-auto">
                <pre className="whitespace-pre-wrap text-sm font-rajdhani">{articleResult}</pre>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Graphics Generator */}
      {activeTab === 'graphics' && (
        <div className="holographic-card p-6 rounded-xl">
          <h4 className="font-orbitron text-sm font-semibold mb-3">Generate Marketing Graphics</h4>
          <p className="text-xs text-muted-foreground mb-4">Uses Puter.js AI image generation. Requires Puter.js connection.</p>
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={imagePrompt}
              onChange={e => setImagePrompt(e.target.value)}
              placeholder="Describe the image, e.g., 'Professional nano silver product banner'"
              className="flex-1 px-3 py-2 rounded-lg input-holographic text-sm bg-input focus:outline-none"
            />
            <button onClick={generateImage} disabled={isLoading} className="px-4 py-2 rounded-lg btn-holographic text-sm font-semibold disabled:opacity-50">
              {isLoading ? 'Creating...' : 'Generate'}
            </button>
          </div>
          {imageResult && (
            <div className="rounded-lg overflow-hidden border border-primary/30">
              <img src={imageResult} alt="Generated" className="w-full" />
            </div>
          )}
          {!isPuterAvailable() && (
            <p className="text-xs text-yellow-400 mt-2">Puter.js not detected. Image generation requires Puter.js connection.</p>
          )}
        </div>
      )}

      {/* Batch Generator */}
      {activeTab === 'batch' && (
        <div className="holographic-card p-6 rounded-xl">
          <h4 className="font-orbitron text-sm font-semibold mb-3">Batch Article Generator</h4>
          <p className="text-xs text-muted-foreground mb-4">Enter one topic per line (max 5). Articles will be generated and saved to your library.</p>
          <textarea
            value={batchTopics}
            onChange={e => setBatchTopics(e.target.value)}
            placeholder={"Nano silver wound healing benefits\nColloidal silver research overview\nNano silver vs traditional antibiotics"}
            rows={5}
            className="w-full px-3 py-2 rounded-lg input-holographic text-sm bg-input focus:outline-none resize-none mb-4"
          />
          <button onClick={handleBatchGenerate} disabled={batchLoading} className="px-6 py-2 rounded-lg btn-holographic text-sm font-semibold disabled:opacity-50">
            {batchLoading ? 'Generating batch...' : `Generate ${batchTopics.split('\n').filter(t => t.trim()).length} Articles`}
          </button>
          {batchResults.length > 0 && (
            <div className="mt-4 space-y-3">
              {batchResults.map((r, i) => (
                <div key={i} className="p-3 rounded-lg bg-muted/30 text-sm">
                  <p className="line-clamp-3">{r}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Content Library */}
      {activeTab === 'library' && (
        <div>
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search your content..."
              className="flex-1 px-3 py-2 rounded-lg input-holographic text-sm bg-input focus:outline-none"
            />
          </div>
          {filteredItems.length === 0 ? (
            <div className="holographic-card p-8 rounded-xl text-center">
              <p className="text-muted-foreground">No content yet. Use the generators to create articles and graphics.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredItems.map(item => (
                <div key={item.id} className="holographic-card p-4 rounded-xl flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        item.type === 'article' ? 'bg-primary/20 text-primary' : 'bg-accent/20 text-accent'
                      }`}>
                        {item.type}
                      </span>
                      <span className="text-xs text-muted-foreground">{new Date(item.createdAt).toLocaleDateString()}</span>
                    </div>
                    <h4 className="font-semibold text-sm truncate">{item.title}</h4>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{item.content.substring(0, 150)}</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => exportContent(item)} className="p-1.5 rounded-lg hover:bg-muted/50 text-muted-foreground" title="Export">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </button>
                    <button onClick={() => deleteItem(item.id)} className="p-1.5 rounded-lg hover:bg-destructive/20 text-destructive" title="Delete">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
