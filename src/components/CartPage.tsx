import React, { useState, useEffect } from 'react';
import { useCartStore, useAuthStore, type Order } from '@/store/appStore';
import { puterStorage } from '@/lib/puter';

interface CartPageProps {
  onNavigate: (page: string) => void;
}

type CheckoutStep = 'cart' | 'shipping' | 'payment' | 'confirmation';

// Helper to load orders
const loadOrders = (): Order[] => {
  try { return JSON.parse(localStorage.getItem('cns_orders') || '[]'); } catch { return []; }
};
const saveOrders = (orders: Order[]) => {
  localStorage.setItem('cns_orders', JSON.stringify(orders));
  puterStorage.save('/canadananosilver/orders.json', orders).catch(() => {});
};

// Generate receipt HTML
const generateReceipt = (order: Order): string => {
  const itemRows = order.items.map(i =>
    `<tr><td style="padding:8px;border-bottom:1px solid #333">${i.product.name}</td><td style="padding:8px;border-bottom:1px solid #333;text-align:center">${i.quantity}</td><td style="padding:8px;border-bottom:1px solid #333;text-align:right">$${(i.product.price * i.quantity).toFixed(2)}</td></tr>`
  ).join('');
  return `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0d1117;color:#e6edf3;padding:32px;border-radius:12px">
    <div style="text-align:center;margin-bottom:24px"><h1 style="color:#0ea5e9;margin:0">Canada Nano Silver</h1><p style="color:#8b949e;margin:4px 0">Order Receipt</p></div>
    <div style="background:#161b22;padding:16px;border-radius:8px;margin-bottom:16px">
      <p style="margin:4px 0"><strong>Order:</strong> ${order.id}</p>
      <p style="margin:4px 0"><strong>Date:</strong> ${new Date(order.createdAt).toLocaleDateString('en-CA', { year:'numeric',month:'long',day:'numeric' })}</p>
      <p style="margin:4px 0"><strong>Status:</strong> <span style="color:#22c55e">${order.paymentStatus}</span></p>
    </div>
    <div style="background:#161b22;padding:16px;border-radius:8px;margin-bottom:16px">
      <h3 style="color:#0ea5e9;margin:0 0 8px">Ship To</h3>
      <p style="margin:2px 0">${order.shippingAddress.name}</p>
      <p style="margin:2px 0">${order.shippingAddress.address}</p>
      <p style="margin:2px 0">${order.shippingAddress.city}, ${order.shippingAddress.province} ${order.shippingAddress.postalCode}</p>
      <p style="margin:2px 0">${order.shippingAddress.country}</p>
    </div>
    <table style="width:100%;border-collapse:collapse;margin-bottom:16px">
      <thead><tr style="border-bottom:2px solid #0ea5e9"><th style="padding:8px;text-align:left;color:#0ea5e9">Item</th><th style="padding:8px;text-align:center;color:#0ea5e9">Qty</th><th style="padding:8px;text-align:right;color:#0ea5e9">Price</th></tr></thead>
      <tbody>${itemRows}</tbody>
    </table>
    <div style="background:#161b22;padding:16px;border-radius:8px">
      <div style="display:flex;justify-content:space-between;margin:4px 0"><span>Subtotal</span><span>$${order.subtotal.toFixed(2)}</span></div>
      ${order.discount > 0 ? `<div style="display:flex;justify-content:space-between;margin:4px 0;color:#22c55e"><span>Discount${order.couponCode ? ` (${order.couponCode})` : ''}</span><span>-$${order.discount.toFixed(2)}</span></div>` : ''}
      <div style="display:flex;justify-content:space-between;margin:4px 0"><span>Tax (13%)</span><span>$${order.tax.toFixed(2)}</span></div>
      <div style="display:flex;justify-content:space-between;margin:4px 0"><span>Shipping</span><span>${order.shipping === 0 ? 'FREE' : '$' + order.shipping.toFixed(2)}</span></div>
      <div style="display:flex;justify-content:space-between;margin:8px 0 0;padding-top:8px;border-top:1px solid #333;font-size:18px;font-weight:bold"><span>Total</span><span style="color:#0ea5e9">$${order.total.toFixed(2)}</span></div>
    </div>
    <p style="text-align:center;color:#8b949e;font-size:12px;margin-top:24px">Products sold for research purposes only. Thank you for your order!</p>
  </div>`;
};

export const CartPage: React.FC<CartPageProps> = ({ onNavigate }) => {
  const { cart, removeFromCart, updateQuantity, clearCart, applyCoupon, removeCoupon } = useCartStore();
  const { user } = useAuthStore();
  const [step, setStep] = useState<CheckoutStep>('cart');
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ valid: boolean; message: string } | null>(null);
  const [processing, setProcessing] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [shipping, setShipping] = useState({ name: user?.name || '', email: user?.email || '', address: '', city: '', province: 'Ontario', postalCode: '', country: 'Canada', phone: '' });
  const [payment, setPayment] = useState({ method: 'card', cardNumber: '', expiry: '', cvc: '', cardName: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => { setOrders(loadOrders()); }, []);

  const handleApplyCoupon = () => {
    if (!couponInput.trim()) return;
    const result = applyCoupon(couponInput.trim());
    setCouponMsg(result);
    if (result.valid) setCouponInput('');
  };

  const validateShipping = (): boolean => {
    const e: Record<string, string> = {};
    if (!shipping.name.trim()) e.name = 'Name is required';
    if (!shipping.email.trim() || !shipping.email.includes('@')) e.email = 'Valid email is required';
    if (!shipping.address.trim()) e.address = 'Address is required';
    if (!shipping.city.trim()) e.city = 'City is required';
    if (!shipping.postalCode.trim()) e.postalCode = 'Postal code is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validatePayment = (): boolean => {
    const e: Record<string, string> = {};
    if (payment.method === 'card') {
      const num = payment.cardNumber.replace(/\s/g, '');
      if (num.length < 13 || num.length > 19 || !/^\d+$/.test(num)) e.cardNumber = 'Valid card number required';
      if (!/^\d{2}\/\d{2}$/.test(payment.expiry)) e.expiry = 'Use MM/YY format';
      if (!/^\d{3,4}$/.test(payment.cvc)) e.cvc = 'Valid CVC required';
      if (!payment.cardName.trim()) e.cardName = 'Name on card required';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const processPayment = async () => {
    if (!validatePayment()) return;
    setProcessing(true);
    // Simulate payment processing (2 seconds)
    await new Promise(r => setTimeout(r, 2000));

    const order: Order = {
      id: `CNS-${Date.now().toString(36).toUpperCase()}`,
      items: [...cart.items],
      subtotal: cart.subtotal,
      tax: cart.tax,
      shipping: cart.shipping,
      discount: cart.discount,
      total: cart.total,
      couponCode: cart.couponCode,
      status: 'processing',
      paymentMethod: payment.method === 'card' ? `Card ending ${payment.cardNumber.replace(/\s/g, '').slice(-4)}` : 'PayPal',
      paymentStatus: 'completed',
      shippingAddress: { ...shipping },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    order.receiptHtml = generateReceipt(order);

    const allOrders = [...loadOrders(), order];
    saveOrders(allOrders);
    setOrders(allOrders);
    setCompletedOrder(order);
    clearCart();
    setProcessing(false);
    setStep('confirmation');
  };

  const downloadReceipt = (order: Order) => {
    const html = order.receiptHtml || generateReceipt(order);
    const blob = new Blob([`<!DOCTYPE html><html><head><title>Receipt ${order.id}</title></head><body style="margin:0;padding:20px;background:#010409">${html}</body></html>`], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `receipt-${order.id}.html`; a.click();
    URL.revokeObjectURL(url);
  };

  const formatCard = (v: string) => v.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ').trim().slice(0, 19);
  const formatExpiry = (v: string) => { const d = v.replace(/\D/g, '').slice(0, 4); return d.length >= 3 ? d.slice(0, 2) + '/' + d.slice(2) : d; };

  // ==================== ORDER HISTORY VIEW ====================
  if (showHistory) {
    return (
      <div className="min-h-screen bg-background pt-20 pb-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h1 className="font-orbitron text-3xl font-bold">Order <span className="text-primary">History</span></h1>
            <button onClick={() => setShowHistory(false)} className="px-4 py-2 rounded-lg bg-muted/50 hover:bg-muted text-sm font-medium transition-colors">Back to Cart</button>
          </div>
          {orders.length === 0 ? (
            <div className="holographic-card p-12 rounded-xl text-center">
              <svg className="w-16 h-16 text-muted-foreground mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
              <h3 className="font-orbitron text-xl font-semibold mb-2">No orders yet</h3>
              <p className="text-muted-foreground">Your order history will appear here after your first purchase.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {[...orders].reverse().map(order => (
                <div key={order.id} className="holographic-card p-6 rounded-xl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="font-orbitron text-lg font-semibold text-primary">{order.id}</h3>
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                          order.status === 'delivered' ? 'bg-green-500/20 text-green-400' :
                          order.status === 'shipped' ? 'bg-blue-500/20 text-blue-400' :
                          order.status === 'processing' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-muted/50 text-muted-foreground'
                        }`}>{order.status}</span>
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                          order.paymentStatus === 'completed' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                        }`}>{order.paymentStatus === 'completed' ? 'Paid' : order.paymentStatus}</span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{new Date(order.createdAt).toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-orbitron text-xl font-bold text-primary">${order.total.toFixed(2)}</span>
                      <button onClick={() => downloadReceipt(order)} className="px-3 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 text-xs font-semibold transition-colors flex items-center gap-1.5">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                        Receipt
                      </button>
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {order.items.map(item => (
                      <div key={item.product.id} className="flex items-center gap-3 p-2 rounded-lg bg-muted/30">
                        <div className="w-10 h-10 rounded bg-primary/10 overflow-hidden flex-shrink-0">
                          <img src={item.product.image} alt="" className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{item.product.name}</p>
                          <p className="text-xs text-muted-foreground">Qty: {item.quantity} &middot; ${(item.product.price * item.quantity).toFixed(2)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  {order.couponCode && <p className="text-xs text-accent mt-3">Coupon: {order.couponCode} (-${order.discount.toFixed(2)})</p>}
                  <p className="text-xs text-muted-foreground mt-2">Paid via {order.paymentMethod} &middot; Shipped to {order.shippingAddress.city}, {order.shippingAddress.province}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==================== CONFIRMATION VIEW ====================
  if (step === 'confirmation' && completedOrder) {
    return (
      <div className="min-h-screen bg-background pt-20 pb-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="holographic-card p-8 rounded-2xl text-center">
            <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <h1 className="font-orbitron text-2xl font-bold mb-2">Order Confirmed!</h1>
            <p className="text-muted-foreground mb-1">Thank you for your purchase.</p>
            <p className="font-orbitron text-primary font-semibold text-lg mb-6">{completedOrder.id}</p>

            <div className="text-left space-y-4 mb-8">
              <div className="p-4 rounded-xl bg-muted/30">
                <h3 className="font-orbitron text-sm font-semibold text-primary mb-3">Order Summary</h3>
                {completedOrder.items.map(item => (
                  <div key={item.product.id} className="flex justify-between text-sm py-1">
                    <span>{item.product.name} x{item.quantity}</span>
                    <span>${(item.product.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
                <div className="border-t border-border/50 mt-3 pt-3 space-y-1">
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">Subtotal</span><span>${completedOrder.subtotal.toFixed(2)}</span></div>
                  {completedOrder.discount > 0 && <div className="flex justify-between text-sm text-accent"><span>Discount{completedOrder.couponCode ? ` (${completedOrder.couponCode})` : ''}</span><span>-${completedOrder.discount.toFixed(2)}</span></div>}
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">Tax</span><span>${completedOrder.tax.toFixed(2)}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">Shipping</span><span>{completedOrder.shipping === 0 ? 'FREE' : `$${completedOrder.shipping.toFixed(2)}`}</span></div>
                  <div className="flex justify-between font-bold text-lg pt-2 border-t border-border/50"><span>Total</span><span className="text-primary">${completedOrder.total.toFixed(2)}</span></div>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-muted/30">
                <h3 className="font-orbitron text-sm font-semibold text-primary mb-2">Shipping To</h3>
                <p className="text-sm">{completedOrder.shippingAddress.name}</p>
                <p className="text-sm text-muted-foreground">{completedOrder.shippingAddress.address}, {completedOrder.shippingAddress.city}, {completedOrder.shippingAddress.province} {completedOrder.shippingAddress.postalCode}</p>
              </div>
              <div className="p-4 rounded-xl bg-muted/30">
                <h3 className="font-orbitron text-sm font-semibold text-primary mb-2">Payment</h3>
                <p className="text-sm">{completedOrder.paymentMethod}</p>
                <p className="text-sm text-green-400">Payment successful</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button onClick={() => downloadReceipt(completedOrder)} className="flex-1 py-3 rounded-lg btn-holographic font-semibold flex items-center justify-center gap-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                Download Receipt
              </button>
              <button onClick={() => onNavigate('products')} className="flex-1 py-3 rounded-lg bg-accent/10 border border-accent/30 text-accent hover:bg-accent/20 font-semibold transition-colors">Continue Shopping</button>
            </div>
            <button onClick={() => { setShowHistory(true); setStep('cart'); }} className="mt-4 text-sm text-muted-foreground hover:text-primary transition-colors">View Order History</button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== MAIN CART + CHECKOUT FLOW ====================
  return (
    <div className="min-h-screen bg-background pt-20 pb-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-orbitron text-3xl font-bold">
            {step === 'cart' ? <>Shopping <span className="text-primary">Cart</span></> :
             step === 'shipping' ? <>Shipping <span className="text-primary">Details</span></> :
             <>Payment <span className="text-primary">Method</span></>}
          </h1>
          <button onClick={() => setShowHistory(true)} className="px-4 py-2 rounded-lg bg-muted/50 hover:bg-muted text-sm font-medium transition-colors flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
            Order History{orders.length > 0 && ` (${orders.length})`}
          </button>
        </div>

        {/* Progress Steps */}
        {cart.items.length > 0 && (
          <div className="flex items-center gap-2 mb-8">
            {(['cart', 'shipping', 'payment'] as CheckoutStep[]).map((s, i) => (
              <React.Fragment key={s}>
                <button
                  onClick={() => { if (i < ['cart', 'shipping', 'payment'].indexOf(step)) setStep(s); }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    step === s ? 'bg-primary text-primary-foreground' :
                    ['cart', 'shipping', 'payment'].indexOf(s) < ['cart', 'shipping', 'payment'].indexOf(step) ? 'bg-primary/20 text-primary' :
                    'bg-muted/30 text-muted-foreground'
                  }`}
                >
                  <span className="w-6 h-6 rounded-full bg-current/20 flex items-center justify-center text-xs font-bold">{i + 1}</span>
                  <span className="hidden sm:inline capitalize">{s === 'cart' ? 'Cart' : s === 'shipping' ? 'Shipping' : 'Payment'}</span>
                </button>
                {i < 2 && <div className={`flex-1 h-px ${['cart', 'shipping', 'payment'].indexOf(s) < ['cart', 'shipping', 'payment'].indexOf(step) ? 'bg-primary' : 'bg-border/50'}`} />}
              </React.Fragment>
            ))}
          </div>
        )}

        {cart.items.length === 0 && step === 'cart' ? (
          <div className="holographic-card p-12 rounded-xl text-center">
            <svg className="w-16 h-16 text-muted-foreground mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" /></svg>
            <h3 className="font-orbitron text-xl font-semibold mb-2">Your cart is empty</h3>
            <p className="text-muted-foreground mb-6">Browse our research-grade products to get started.</p>
            <button onClick={() => onNavigate('products')} className="px-6 py-3 rounded-lg btn-holographic font-semibold">Browse Products</button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left Content */}
            <div className="lg:col-span-2">
              {/* STEP 1: Cart Items */}
              {step === 'cart' && (
                <div className="space-y-4">
                  {cart.items.map(item => (
                    <div key={item.product.id} className="holographic-card p-4 rounded-xl flex gap-4">
                      <div className="w-20 h-20 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 overflow-hidden flex-shrink-0">
                        <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=100'; }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm">{item.product.name}</h4>
                        <p className="text-xs text-muted-foreground">{item.product.concentration} - {item.product.volume}</p>
                        <div className="flex items-center gap-3 mt-2">
                          <div className="flex items-center gap-1">
                            <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)} className="w-7 h-7 rounded-md bg-muted/50 hover:bg-muted flex items-center justify-center text-sm">-</button>
                            <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)} className="w-7 h-7 rounded-md bg-muted/50 hover:bg-muted flex items-center justify-center text-sm">+</button>
                          </div>
                          <button onClick={() => removeFromCart(item.product.id)} className="text-xs text-destructive hover:underline">Remove</button>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-orbitron font-bold text-primary">${(item.product.price * item.quantity).toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">${item.product.price.toFixed(2)} each</p>
                      </div>
                    </div>
                  ))}
                  <div className="flex items-center justify-between">
                    <button onClick={clearCart} className="text-sm text-muted-foreground hover:text-destructive transition-colors">Clear Cart</button>
                    <button onClick={() => onNavigate('products')} className="text-sm text-primary hover:underline">Continue Shopping</button>
                  </div>

                  {/* Coupon Code */}
                  <div className="holographic-card p-4 rounded-xl">
                    <h4 className="font-orbitron text-sm font-semibold mb-3">Coupon Code</h4>
                    {cart.couponCode ? (
                      <div className="flex items-center justify-between p-3 rounded-lg bg-accent/10 border border-accent/30">
                        <div>
                          <span className="text-sm font-semibold text-accent">{cart.couponCode}</span>
                          <span className="text-sm text-muted-foreground ml-2">(-${cart.discount.toFixed(2)})</span>
                        </div>
                        <button onClick={removeCoupon} className="text-xs text-destructive hover:underline">Remove</button>
                      </div>
                    ) : (
                      <div>
                        <div className="flex gap-2">
                          <input type="text" value={couponInput} onChange={e => setCouponInput(e.target.value.toUpperCase())} onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()} placeholder="Enter coupon code" className="flex-1 px-3 py-2 rounded-lg input-holographic text-sm bg-input focus:outline-none" />
                          <button onClick={handleApplyCoupon} className="px-4 py-2 rounded-lg btn-holographic text-sm font-semibold">Apply</button>
                        </div>
                        {couponMsg && <p className={`text-xs mt-2 ${couponMsg.valid ? 'text-accent' : 'text-destructive'}`}>{couponMsg.message}</p>}
                        <p className="text-[10px] text-muted-foreground mt-2">Try: NANO10, SILVER20, WELCOME15</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 2: Shipping */}
              {step === 'shipping' && (
                <div className="holographic-card p-6 rounded-xl">
                  <h3 className="font-orbitron text-lg font-semibold mb-6">Shipping Address</h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {([
                      { key: 'name', label: 'Full Name', type: 'text', placeholder: 'John Doe', span: false },
                      { key: 'email', label: 'Email Address', type: 'email', placeholder: 'john@example.com', span: false },
                      { key: 'address', label: 'Street Address', type: 'text', placeholder: '123 Main St', span: true },
                      { key: 'city', label: 'City', type: 'text', placeholder: 'Toronto', span: false },
                      { key: 'province', label: 'Province', type: 'text', placeholder: 'Ontario', span: false },
                      { key: 'postalCode', label: 'Postal Code', type: 'text', placeholder: 'M5V 1A1', span: false },
                      { key: 'country', label: 'Country', type: 'text', placeholder: 'Canada', span: false },
                      { key: 'phone', label: 'Phone (optional)', type: 'tel', placeholder: '+1 (416) 555-0123', span: true },
                    ] as const).map(field => (
                      <div key={field.key} className={field.span ? 'sm:col-span-2' : ''}>
                        <label className="block text-sm font-medium mb-1">{field.label}</label>
                        <input
                          type={field.type}
                          value={shipping[field.key]}
                          onChange={e => setShipping({ ...shipping, [field.key]: e.target.value })}
                          placeholder={field.placeholder}
                          className={`w-full px-3 py-2.5 rounded-lg input-holographic text-sm bg-input focus:outline-none ${errors[field.key] ? 'border-destructive' : ''}`}
                        />
                        {errors[field.key] && <p className="text-xs text-destructive mt-1">{errors[field.key]}</p>}
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button onClick={() => setStep('cart')} className="px-6 py-2.5 rounded-lg bg-muted/50 hover:bg-muted text-sm font-medium transition-colors">Back</button>
                    <button onClick={() => { if (validateShipping()) setStep('payment'); }} className="flex-1 py-2.5 rounded-lg btn-holographic font-semibold">Continue to Payment</button>
                  </div>
                </div>
              )}

              {/* STEP 3: Payment */}
              {step === 'payment' && (
                <div className="holographic-card p-6 rounded-xl">
                  <h3 className="font-orbitron text-lg font-semibold mb-6">Payment Method</h3>

                  {/* Method Selection */}
                  <div className="flex gap-3 mb-6">
                    {[
                      { id: 'card', label: 'Credit / Debit Card', icon: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z' },
                      { id: 'paypal', label: 'PayPal', icon: 'M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z' },
                    ].map(m => (
                      <button key={m.id} onClick={() => setPayment({ ...payment, method: m.id })}
                        className={`flex-1 p-4 rounded-xl border-2 transition-all flex items-center gap-3 ${payment.method === m.id ? 'border-primary bg-primary/5' : 'border-border/50 hover:border-primary/30'}`}>
                        <svg className={`w-6 h-6 ${payment.method === m.id ? 'text-primary' : 'text-muted-foreground'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={m.icon} /></svg>
                        <span className="text-sm font-medium">{m.label}</span>
                      </button>
                    ))}
                  </div>

                  {payment.method === 'card' ? (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">Card Number</label>
                        <input type="text" value={payment.cardNumber} onChange={e => setPayment({ ...payment, cardNumber: formatCard(e.target.value) })} placeholder="4242 4242 4242 4242" maxLength={19}
                          className={`w-full px-3 py-2.5 rounded-lg input-holographic text-sm bg-input focus:outline-none font-mono tracking-wider ${errors.cardNumber ? 'border-destructive' : ''}`} />
                        {errors.cardNumber && <p className="text-xs text-destructive mt-1">{errors.cardNumber}</p>}
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-1">Expiry Date</label>
                          <input type="text" value={payment.expiry} onChange={e => setPayment({ ...payment, expiry: formatExpiry(e.target.value) })} placeholder="MM/YY" maxLength={5}
                            className={`w-full px-3 py-2.5 rounded-lg input-holographic text-sm bg-input focus:outline-none font-mono ${errors.expiry ? 'border-destructive' : ''}`} />
                          {errors.expiry && <p className="text-xs text-destructive mt-1">{errors.expiry}</p>}
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1">CVC</label>
                          <input type="text" value={payment.cvc} onChange={e => setPayment({ ...payment, cvc: e.target.value.replace(/\D/g, '').slice(0, 4) })} placeholder="123" maxLength={4}
                            className={`w-full px-3 py-2.5 rounded-lg input-holographic text-sm bg-input focus:outline-none font-mono ${errors.cvc ? 'border-destructive' : ''}`} />
                          {errors.cvc && <p className="text-xs text-destructive mt-1">{errors.cvc}</p>}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Name on Card</label>
                        <input type="text" value={payment.cardName} onChange={e => setPayment({ ...payment, cardName: e.target.value })} placeholder="John Doe"
                          className={`w-full px-3 py-2.5 rounded-lg input-holographic text-sm bg-input focus:outline-none ${errors.cardName ? 'border-destructive' : ''}`} />
                        {errors.cardName && <p className="text-xs text-destructive mt-1">{errors.cardName}</p>}
                      </div>
                      <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/30">
                        <svg className="w-4 h-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                        <span className="text-xs text-muted-foreground">Your payment information is encrypted and secure.</span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8 rounded-xl bg-muted/30">
                      <div className="w-16 h-16 rounded-full bg-blue-500/20 flex items-center justify-center mx-auto mb-4">
                        <span className="font-bold text-blue-400 text-lg">PP</span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">You will be redirected to PayPal to complete your payment.</p>
                      <p className="text-xs text-muted-foreground">PayPal integration is simulated for demo purposes.</p>
                    </div>
                  )}

                  <div className="flex gap-3 mt-6">
                    <button onClick={() => setStep('shipping')} className="px-6 py-2.5 rounded-lg bg-muted/50 hover:bg-muted text-sm font-medium transition-colors">Back</button>
                    <button onClick={processPayment} disabled={processing} className="flex-1 py-3 rounded-lg btn-holographic font-semibold disabled:opacity-50 flex items-center justify-center gap-2">
                      {processing ? (
                        <><div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> Processing Payment...</>
                      ) : (
                        <><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg> Pay ${cart.total.toFixed(2)} CAD</>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right: Order Summary (sticky) */}
            <div className="holographic-card p-6 rounded-xl h-fit sticky top-24">
              <h3 className="font-orbitron text-lg font-semibold mb-4">Order Summary</h3>
              {step !== 'cart' && (
                <div className="space-y-2 mb-4 pb-4 border-b border-border/50">
                  {cart.items.map(item => (
                    <div key={item.product.id} className="flex justify-between text-sm">
                      <span className="text-muted-foreground truncate max-w-[180px]">{item.product.name} x{item.quantity}</span>
                      <span>${(item.product.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Subtotal</span><span>${cart.subtotal.toFixed(2)}</span></div>
                {cart.discount > 0 && (
                  <div className="flex justify-between text-sm text-accent"><span>Discount{cart.couponCode ? ` (${cart.couponCode})` : ''}</span><span>-${cart.discount.toFixed(2)}</span></div>
                )}
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Tax (13%)</span><span>${cart.tax.toFixed(2)}</span></div>
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Shipping</span><span>{cart.shipping === 0 ? 'FREE' : `$${cart.shipping.toFixed(2)}`}</span></div>
                <div className="border-t border-border/50 pt-3 flex justify-between font-bold"><span>Total</span><span className="text-primary font-orbitron">${cart.total.toFixed(2)}</span></div>
              </div>
              {cart.subtotal > 0 && cart.subtotal < 100 && (
                <p className="text-xs text-accent mb-4">Add ${(100 - cart.subtotal).toFixed(2)} more for free shipping!</p>
              )}
              {step === 'cart' && (
                <button onClick={() => setStep('shipping')} className="w-full py-3 rounded-lg btn-holographic font-semibold">
                  Proceed to Checkout
                </button>
              )}
              <p className="text-[10px] text-muted-foreground text-center mt-3">Products sold for research purposes only.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
