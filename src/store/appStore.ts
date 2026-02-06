import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// Types
export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: 'superadmin' | 'affiliate' | 'distributor' | 'customer' | 'visitor';
  membershipStatus: string;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  concentration: string;
  volume: string;
  tags: string[];
  isFeatured: boolean;
  inStock: boolean;
  rating: number;
  reviewCount: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  discount: number;
  couponCode?: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  couponCode?: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  paymentMethod: string;
  paymentStatus: 'pending' | 'completed' | 'failed' | 'refunded';
  shippingAddress: {
    name: string;
    email: string;
    address: string;
    city: string;
    province: string;
    postalCode: string;
    country: string;
    phone: string;
  };
  createdAt: string;
  updatedAt: string;
  receiptHtml?: string;
}


export interface PubMedArticle {
  pmid: string;
  title: string;
  abstract: string;
  authors: string[];
  journal: string;
  publicationDate: string;
  year: number;
  doi?: string;
  url: string;
  keywords: string[];
}

export interface DiseaseEntry {
  id: string;
  name: string;
  category: string;
  description: string;
  searchTerms: string[];
  isActive: boolean;
  articleCount: number;
}

export interface WellnessEntry {
  id: string;
  userId: string;
  productUsed: string;
  condition: string;
  symptoms: string;
  age: string;
  sex: string;
  location: string;
  name: string;
  anonymous: boolean;
  consentGiven: boolean;
  createdAt: string;
  outcome?: string;
}

export interface ContentItem {
  id: string;
  type: 'article' | 'graphic' | 'report';
  title: string;
  content: string;
  imageUrl?: string;
  createdBy: string;
  createdAt: string;
  tags: string[];
}

// Demo users
const DEMO_USERS: User[] = [
  {
    id: 'admin-001',
    email: 'admin@canadananosilver.com',
    password: 'SuperAdmin2026!',
    name: 'Super Admin',
    role: 'superadmin',
    membershipStatus: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'affiliate-001',
    email: 'affiliate@demo.com',
    password: 'Affiliate2026!',
    name: 'Demo Affiliate',
    role: 'affiliate',
    membershipStatus: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'distributor-001',
    email: 'distributor@demo.com',
    password: 'Distributor2026!',
    name: 'Demo Distributor',
    role: 'distributor',
    membershipStatus: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'customer-001',
    email: 'customer@demo.com',
    password: 'Customer2026!',
    name: 'Demo Customer',
    role: 'customer',
    membershipStatus: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// Sample products
const SAMPLE_PRODUCTS: Product[] = [
  {
    id: 'p1', name: '10ppm Nano Silver Solution', description: 'Premium 10 parts per million nano silver solution for research applications. Ultra-small 3-5nm particles for maximum bioavailability.', price: 49.99, category: 'Solutions', image: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=400', concentration: '10ppm', volume: '500ml', tags: ['research', 'solution', '10ppm'], isFeatured: true, inStock: true, rating: 4.8, reviewCount: 124,
  },
  {
    id: 'p2', name: '20ppm Enhanced Solution', description: 'Enhanced 20ppm nano silver solution with superior particle stability. Ideal for advanced research protocols.', price: 79.99, category: 'Solutions', image: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400', concentration: '20ppm', volume: '500ml', tags: ['research', 'solution', '20ppm', 'enhanced'], isFeatured: true, inStock: true, rating: 4.9, reviewCount: 89,
  },
  {
    id: 'p3', name: 'Topical Nano Silver Gel', description: 'External-use nano silver gel formulation. GMP-certified manufacturing with third-party testing.', price: 34.99, category: 'Topical', image: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400', concentration: '15ppm', volume: '100ml', tags: ['topical', 'gel', 'external'], isFeatured: true, inStock: true, rating: 4.7, reviewCount: 67,
  },
  {
    id: 'p4', name: 'Nano Silver Nasal Spray', description: 'Fine-mist nasal spray with nano silver particles. Precision delivery system.', price: 29.99, category: 'Spray', image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400', concentration: '10ppm', volume: '30ml', tags: ['spray', 'nasal', 'mist'], isFeatured: true, inStock: true, rating: 4.6, reviewCount: 45,
  },
  {
    id: 'p5', name: '50ppm Concentrated Solution', description: 'High-concentration 50ppm solution for advanced laboratory research. Professional grade.', price: 129.99, category: 'Solutions', image: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?w=400', concentration: '50ppm', volume: '250ml', tags: ['concentrated', 'lab', '50ppm'], isFeatured: false, inStock: true, rating: 4.9, reviewCount: 32,
  },
  {
    id: 'p6', name: 'Nano Silver Wound Dressing', description: 'Sterile wound dressing infused with nano silver particles. Medical-grade packaging.', price: 24.99, category: 'Topical', image: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=400', concentration: '20ppm', volume: '10 pack', tags: ['wound', 'dressing', 'sterile'], isFeatured: false, inStock: true, rating: 4.5, reviewCount: 28,
  },
  {
    id: 'p7', name: 'Pet Nano Silver Spray', description: 'Veterinary-grade nano silver spray for animal research applications.', price: 39.99, category: 'Spray', image: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=400', concentration: '10ppm', volume: '250ml', tags: ['pet', 'veterinary', 'spray'], isFeatured: false, inStock: true, rating: 4.7, reviewCount: 56,
  },
  {
    id: 'p8', name: 'Research Starter Kit', description: 'Complete starter kit with 10ppm solution, topical gel, and nasal spray. Perfect for new researchers.', price: 99.99, category: 'Kits', image: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=400', concentration: 'Mixed', volume: 'Multi-pack', tags: ['kit', 'starter', 'bundle'], isFeatured: true, inStock: true, rating: 4.8, reviewCount: 78,
  },
];

// Disease Library
export const diseaseLibrary: DiseaseEntry[] = [
  { id: '1', name: 'COVID-19 / SARS-CoV-2', category: 'viral', description: 'Novel coronavirus disease', searchTerms: ['SARS-CoV-2', 'COVID-19', 'coronavirus'], isActive: true, articleCount: 0 },
  { id: '2', name: 'HIV / AIDS', category: 'viral', description: 'Human Immunodeficiency Virus', searchTerms: ['HIV', 'AIDS'], isActive: true, articleCount: 0 },
  { id: '3', name: 'Influenza', category: 'viral', description: 'Seasonal flu virus', searchTerms: ['influenza', 'flu virus', 'H1N1'], isActive: true, articleCount: 0 },
  { id: '4', name: 'Herpes Simplex', category: 'viral', description: 'HSV-1 and HSV-2', searchTerms: ['herpes simplex', 'HSV'], isActive: true, articleCount: 0 },
  { id: '5', name: 'Hepatitis B & C', category: 'viral', description: 'HBV/HCV infection', searchTerms: ['hepatitis B', 'hepatitis C', 'HBV', 'HCV'], isActive: true, articleCount: 0 },
  { id: '6', name: 'Ebola Virus', category: 'viral', description: 'Ebola hemorrhagic fever', searchTerms: ['Ebola', 'Ebolavirus'], isActive: true, articleCount: 0 },
  { id: '7', name: 'Dengue Fever', category: 'viral', description: 'Dengue virus infection', searchTerms: ['dengue', 'dengue virus'], isActive: true, articleCount: 0 },
  { id: '11', name: 'MRSA / Staphylococcus', category: 'bacterial', description: 'MRSA and MSSA infections', searchTerms: ['Staphylococcus aureus', 'MRSA'], isActive: true, articleCount: 0 },
  { id: '12', name: 'E. coli', category: 'bacterial', description: 'Escherichia coli infections', searchTerms: ['E. coli', 'Escherichia coli'], isActive: true, articleCount: 0 },
  { id: '13', name: 'Pseudomonas', category: 'bacterial', description: 'Pseudomonas infections', searchTerms: ['Pseudomonas aeruginosa'], isActive: true, articleCount: 0 },
  { id: '14', name: 'Tuberculosis', category: 'bacterial', description: 'Mycobacterium tuberculosis', searchTerms: ['tuberculosis', 'TB'], isActive: true, articleCount: 0 },
  { id: '15', name: 'Salmonella', category: 'bacterial', description: 'Salmonellosis', searchTerms: ['Salmonella'], isActive: true, articleCount: 0 },
  { id: '21', name: 'Malaria', category: 'parasitic', description: 'Plasmodium infection', searchTerms: ['malaria', 'Plasmodium'], isActive: true, articleCount: 0 },
  { id: '22', name: 'Giardia', category: 'parasitic', description: 'Giardiasis', searchTerms: ['Giardia', 'giardiasis'], isActive: true, articleCount: 0 },
  { id: '23', name: 'Toxoplasma', category: 'parasitic', description: 'Toxoplasmosis', searchTerms: ['Toxoplasma', 'toxoplasmosis'], isActive: true, articleCount: 0 },
  { id: '29', name: 'Candida', category: 'fungal', description: 'Candidiasis', searchTerms: ['Candida', 'candidiasis'], isActive: true, articleCount: 0 },
  { id: '30', name: 'Aspergillus', category: 'fungal', description: 'Aspergillosis', searchTerms: ['Aspergillus', 'aspergillosis'], isActive: true, articleCount: 0 },
  { id: '32', name: 'Wound Healing', category: 'other', description: 'Chronic wounds, burns', searchTerms: ['wound healing', 'burn treatment'], isActive: true, articleCount: 0 },
  { id: '33', name: 'Biofilm', category: 'other', description: 'Microbial biofilms', searchTerms: ['biofilm', 'bacterial biofilm'], isActive: true, articleCount: 0 },
  { id: '34', name: 'Antibiotic Resistance', category: 'other', description: 'Drug-resistant pathogens', searchTerms: ['antibiotic resistance', 'multidrug resistant'], isActive: true, articleCount: 0 },
];

// Auth Store
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  register: (email: string, password: string, name: string, role: User['role']) => Promise<boolean>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        await new Promise(resolve => setTimeout(resolve, 500));

        let users: User[] = JSON.parse(localStorage.getItem('cns_users') || '[]');
        if (users.length === 0) {
          users = [...DEMO_USERS];
          localStorage.setItem('cns_users', JSON.stringify(users));
        }
        // Ensure demo users always exist
        for (const demo of DEMO_USERS) {
          if (!users.find(u => u.email === demo.email)) {
            users.push(demo);
          }
        }
        localStorage.setItem('cns_users', JSON.stringify(users));

        const user = users.find(u => u.email === email && u.password === password);
        if (user) {
          set({ user, isAuthenticated: true, isLoading: false });
          return true;
        }
        set({ isLoading: false });
        return false;
      },

      logout: () => {
        set({ user: null, isAuthenticated: false });
      },

      register: async (email: string, password: string, name: string, role: User['role']) => {
        await new Promise(resolve => setTimeout(resolve, 500));
        const users: User[] = JSON.parse(localStorage.getItem('cns_users') || '[]');
        if (users.find(u => u.email === email)) return false;
        const newUser: User = {
          id: `user-${Date.now()}`,
          email, password, name, role,
          membershipStatus: 'active',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        users.push(newUser);
        localStorage.setItem('cns_users', JSON.stringify(users));
        set({ user: newUser, isAuthenticated: true });
        return true;
      },
    }),
    { name: 'cns-auth', storage: createJSONStorage(() => localStorage) }
  )
);

// Cart Store
interface CartState {
  cart: Cart;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => { valid: boolean; message: string };
  removeCoupon: () => void;
}

const VALID_COUPONS: Record<string, { discount: number; type: 'percent' | 'fixed'; label: string }> = {
  'NANO10': { discount: 10, type: 'percent', label: '10% off' },
  'SILVER20': { discount: 20, type: 'fixed', label: '$20 off' },
  'WELCOME15': { discount: 15, type: 'percent', label: '15% off first order' },
};

const calcCart = (items: CartItem[], discount = 0, couponCode?: string): Cart => {
  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const tax = (subtotal - discount) * 0.13;
  const shipping = subtotal > 100 ? 0 : 15;
  return { items, subtotal, tax: Math.max(0, tax), shipping, total: Math.max(0, subtotal + Math.max(0, tax) + shipping - discount), discount, couponCode };
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cart: { items: [], subtotal: 0, tax: 0, shipping: 0, total: 0, discount: 0 },
      addToCart: (product, quantity = 1) => {
        const { cart } = get();
        const existing = cart.items.find(i => i.product.id === product.id);
        const items = existing
          ? cart.items.map(i => i.product.id === product.id ? { ...i, quantity: i.quantity + quantity } : i)
          : [...cart.items, { product, quantity }];
        set({ cart: calcCart(items, cart.discount, cart.couponCode) });
      },
      removeFromCart: (productId) => {
        const { cart } = get();
        set({ cart: calcCart(cart.items.filter(i => i.product.id !== productId), cart.discount, cart.couponCode) });
      },
      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) { get().removeFromCart(productId); return; }
        const { cart } = get();
        set({ cart: calcCart(cart.items.map(i => i.product.id === productId ? { ...i, quantity } : i), cart.discount, cart.couponCode) });
      },
      clearCart: () => set({ cart: { items: [], subtotal: 0, tax: 0, shipping: 0, total: 0, discount: 0 } }),
      applyCoupon: (code: string) => {
        const coupon = VALID_COUPONS[code.toUpperCase()];
        if (!coupon) return { valid: false, message: 'Invalid coupon code.' };
        const { cart } = get();
        const discount = coupon.type === 'percent' ? cart.subtotal * (coupon.discount / 100) : coupon.discount;
        set({ cart: calcCart(cart.items, discount, code.toUpperCase()) });
        return { valid: true, message: `Coupon applied: ${coupon.label}` };
      },
      removeCoupon: () => {
        const { cart } = get();
        set({ cart: calcCart(cart.items, 0, undefined) });
      },
    }),
    { name: 'cns-cart', storage: createJSONStorage(() => localStorage) }
  )
);


// Product Store
interface ProductState {
  products: Product[];
  fetchProducts: () => void;
  searchProducts: (query: string) => Product[];
  getByCategory: (cat: string) => Product[];
}

export const useProductStore = create<ProductState>()((set, get) => ({
  products: [],
  fetchProducts: () => {
    const stored = JSON.parse(localStorage.getItem('cns_products') || '[]');
    if (stored.length === 0) {
      localStorage.setItem('cns_products', JSON.stringify(SAMPLE_PRODUCTS));
      set({ products: SAMPLE_PRODUCTS });
    } else {
      set({ products: stored });
    }
  },
  searchProducts: (query) => {
    const q = query.toLowerCase();
    return get().products.filter(p =>
      p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.tags.some(t => t.includes(q))
    );
  },
  getByCategory: (cat) => get().products.filter(p => p.category === cat),
}));

// Research Store
interface ResearchState {
  articles: PubMedArticle[];
  isLoading: boolean;
  totalCount: number;
  searchQuery: string;
  searchArticles: (query: string) => Promise<void>;
  searchByDisease: (diseaseId: string) => Promise<void>;
  clearSearch: () => void;
}

export const useResearchStore = create<ResearchState>()((set, get) => ({
  articles: [],
  isLoading: false,
  totalCount: 0,
  searchQuery: '',

  searchArticles: async (query) => {
    set({ isLoading: true, searchQuery: query });
    try {
      const searchTerm = `(silver nanoparticles OR colloidal silver) AND (${query})`;
      const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(searchTerm)}&retmode=json&retmax=20`;
      const searchResponse = await fetch(searchUrl);
      const searchData = await searchResponse.json();
      const ids = searchData.esearchresult?.idlist || [];
      const totalCount = parseInt(searchData.esearchresult?.count || '0');

      if (ids.length === 0) { set({ articles: [], isLoading: false, totalCount: 0 }); return; }

      const summaryUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids.join(',')}&retmode=json`;
      const summaryResponse = await fetch(summaryUrl);
      const summaryData = await summaryResponse.json();

      const articles: PubMedArticle[] = ids.map((id: string) => {
        const a = summaryData.result?.[id];
        return {
          pmid: id,
          title: a?.title || 'No title available',
          abstract: '',
          authors: a?.authors?.map((au: any) => au.name) || [],
          journal: a?.fulljournalname || a?.source || 'Unknown',
          publicationDate: a?.pubdate || 'Unknown',
          year: parseInt(a?.pubdate?.split(' ')[0]) || new Date().getFullYear(),
          doi: a?.elocationid,
          url: `https://pubmed.ncbi.nlm.nih.gov/${id}/`,
          keywords: [],
        };
      });
      set({ articles, totalCount, isLoading: false });
    } catch (error) {
      console.error('PubMed search error:', error);
      set({ articles: [], isLoading: false });
    }
  },

  searchByDisease: async (diseaseId: string) => {
    const disease = diseaseLibrary.find(d => d.id === diseaseId);
    if (!disease) return;
    await get().searchArticles(disease.searchTerms.join(' OR '));
  },

  clearSearch: () => set({ articles: [], searchQuery: '', totalCount: 0 }),
}));

// Wellness Store
interface WellnessState {
  entries: WellnessEntry[];
  addEntry: (entry: Omit<WellnessEntry, 'id' | 'createdAt'>) => void;
  getEntries: () => WellnessEntry[];
  getAggregatedStats: () => any;
}

export const useWellnessStore = create<WellnessState>()(
  persist(
    (set, get) => ({
      entries: JSON.parse(localStorage.getItem('cns_wellness') || '[]'),
      addEntry: (entry) => {
        const newEntry: WellnessEntry = {
          ...entry,
          id: `we-${Date.now()}`,
          createdAt: new Date().toISOString(),
        };
        const entries = [...get().entries, newEntry];
        localStorage.setItem('cns_wellness', JSON.stringify(entries));
        set({ entries });
      },
      getEntries: () => get().entries,
      getAggregatedStats: () => {
        const entries = get().entries;
        const conditions: Record<string, number> = {};
        const products: Record<string, number> = {};
        const locations: Record<string, number> = {};
        const ageGroups: Record<string, number> = { '18-30': 0, '31-45': 0, '46-60': 0, '60+': 0 };

        entries.forEach(e => {
          conditions[e.condition] = (conditions[e.condition] || 0) + 1;
          products[e.productUsed] = (products[e.productUsed] || 0) + 1;
          locations[e.location] = (locations[e.location] || 0) + 1;
          const age = parseInt(e.age);
          if (age <= 30) ageGroups['18-30']++;
          else if (age <= 45) ageGroups['31-45']++;
          else if (age <= 60) ageGroups['46-60']++;
          else ageGroups['60+']++;
        });

        return { conditions, products, locations, ageGroups, total: entries.length };
      },
    }),
    { name: 'cns-wellness', storage: createJSONStorage(() => localStorage) }
  )
);

// Content Library Store
interface ContentState {
  items: ContentItem[];
  addItem: (item: Omit<ContentItem, 'id' | 'createdAt'>) => void;
  deleteItem: (id: string) => void;
  searchItems: (query: string) => ContentItem[];
}

export const useContentStore = create<ContentState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) => {
        const newItem: ContentItem = { ...item, id: `ci-${Date.now()}`, createdAt: new Date().toISOString() };
        set({ items: [...get().items, newItem] });
      },
      deleteItem: (id) => set({ items: get().items.filter(i => i.id !== id) }),
      searchItems: (query) => {
        const q = query.toLowerCase();
        return get().items.filter(i => i.title.toLowerCase().includes(q) || i.tags.some(t => t.includes(q)));
      },
    }),
    { name: 'cns-content', storage: createJSONStorage(() => localStorage) }
  )
);
