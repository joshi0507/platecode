'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Loader2, Phone, ArrowLeft, User, Mail } from 'lucide-react';
import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useCartStore } from '@/store/cart';
import { useAuthStore } from '@/store/auth';
import { toast } from 'sonner';

export default function CheckoutPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const slug = searchParams.get('slug');

  const { items, getTotal, orderType, tableNumber, restaurantId, clearCart } = useCartStore();
  const { isAuthenticated, setUser, setCustomerId } = useAuthStore();

  const [step, setStep] = useState<'login' | 'otp' | 'profile'>('login');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [recaptchaVerified, setRecaptchaVerified] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && !recaptchaVerified) {
      try {
        const verifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
          size: 'invisible',
        });
        (window as any).recaptchaVerifier = verifier;
        setRecaptchaVerified(true);
      } catch (err) {
        console.error('Recaptcha error:', err);
      }
    }
  }, [recaptchaVerified]);

  useEffect(() => {
    if (!restaurantId || items.length === 0) {
      router.push(`/r/${slug}`);
    }
  }, [restaurantId, items.length]);

  const handleSendOTP = async () => {
    if (!phone || phone.length < 10) {
      setError('Please enter a valid phone number');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const verifier = (window as any).recaptchaVerifier;
      const formattedPhone = phone.startsWith('+') ? phone : `+${phone}`;
      
      const result = await signInWithPhoneNumber(auth, formattedPhone, verifier);
      setConfirmationResult(result);
      setStep('otp');
    } catch (err: any) {
      console.error('OTP send error:', err);
      setError(err.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp || otp.length < 6) {
      setError('Please enter valid OTP');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await confirmationResult!.confirm(otp);
      const idToken = await result.user.getIdToken();

      const response = await fetch('/api/auth/customer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          idToken, 
          restaurantSlug: slug,
        }),
      });

      const data = await response.json();

      if (!response.ok && !data.needsProfile) {
        throw new Error(data.error || 'Login failed');
      }

      if (data.needsProfile) {
        setStep('profile');
      } else {
        localStorage.setItem('palatecode_token', data.token);
        setUser(data.customer);
        setCustomerId(data.customer.id);
        await placeOrder(data.customer.id);
      }
    } catch (err: any) {
      console.error('Verify error:', err);
      setError(err.message || 'Failed to verify OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteProfile = async () => {
    if (!name) {
      setError('Please enter your name');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const verifier = (window as any).recaptchaVerifier;
      const formattedPhone = phone.startsWith('+') ? phone : `+${phone}`;
      
      const result = await signInWithPhoneNumber(auth, formattedPhone, verifier);
      const userCredential = result as any;
      const idToken = await userCredential.user.getIdToken();

      const response = await fetch('/api/auth/customer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          idToken, 
          restaurantSlug: slug,
          name,
          email: email || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      localStorage.setItem('palatecode_token', data.token);
      setUser(data.customer);
      setCustomerId(data.customer.id);

      await placeOrder(data.customer.id);
    } catch (err: any) {
      console.error('Profile completion error:', err);
      setError(err.message || 'Failed to complete profile');
    } finally {
      setLoading(false);
    }
  };

  const placeOrder = async (customerId: string) => {
    setLoading(true);
    try {
      const orderItems = items.map(item => ({
        _id: item._id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      }));

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          restaurantId,
          customerId,
          tableNumber,
          orderType,
          totalAmount: getTotal(),
          items: orderItems,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to place order');
      }

      clearCart();
      router.push(`/r/${slug}/success/${data.order._id}`);
    } catch (err: any) {
      console.error('Order error:', err);
      toast.error(err.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div id="recaptcha-container"></div>
      
      <header className="bg-white border-b p-4">
        <div className="max-w-md mx-auto flex items-center gap-2">
          <Link href={`/r/${slug}/cart`}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="font-semibold text-slate-900">Checkout</h1>
        </div>
      </header>

      <main className="max-w-md mx-auto p-4 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Order Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {items.map((item) => (
                <div key={item._id} className="flex justify-between text-sm">
                  <span>{item.name} x {item.quantity}</span>
                  <span>₹{item.price * item.quantity}</span>
                </div>
              ))}
              <div className="border-t pt-2 flex justify-between font-semibold">
                <span>Total</span>
                <span>₹{getTotal()}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {step === 'login' ? 'Login to Continue' : step === 'otp' ? 'Verify OTP' : 'Your Details'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {step === 'login' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <Input
                      type="tel"
                      placeholder="+1234567890"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                {error && <p className="text-red-500 text-sm">{error}</p>}

                <Button 
                  className="w-full bg-amber-500 hover:bg-amber-600 text-slate-900"
                  onClick={handleSendOTP}
                  disabled={loading}
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Continue'}
                </Button>
              </div>
            )}

            {step === 'otp' && (
              <div className="space-y-4">
                <p className="text-sm text-slate-600">
                  Enter the 6-digit code sent to {phone}
                </p>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    OTP Code
                  </label>
                  <Input
                    type="text"
                    placeholder="123456"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    maxLength={6}
                    className="text-center text-2xl tracking-widest"
                  />
                </div>

                {error && <p className="text-red-500 text-sm">{error}</p>}

                <Button 
                  className="w-full bg-amber-500 hover:bg-amber-600 text-slate-900"
                  onClick={handleVerifyOTP}
                  disabled={loading}
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Verify OTP'}
                </Button>

                <Button 
                  variant="ghost" 
                  className="w-full"
                  onClick={() => { setStep('login'); setOtp(''); }}
                >
                  Change Phone Number
                </Button>
              </div>
            )}

            {step === 'profile' && (
              <div className="space-y-4">
                <p className="text-sm text-slate-600 mb-4">
                  Please provide your details to complete the order
                </p>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <Input
                      placeholder="John Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Email (Optional)
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <Input
                      type="email"
                      placeholder="john@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                {error && <p className="text-red-500 text-sm">{error}</p>}

                <Button 
                  className="w-full bg-amber-500 hover:bg-amber-600 text-slate-900"
                  onClick={handleCompleteProfile}
                  disabled={loading || !name}
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Place Order'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}