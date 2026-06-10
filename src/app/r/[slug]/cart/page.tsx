'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Minus, Plus, ArrowLeft, Trash2, Loader2, Utensils } from 'lucide-react';
import { useCartStore } from '@/store/cart';
import { useAuthStore } from '@/store/auth';
import { cn } from '@/lib/utils';

export default function CartPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const slug = searchParams.get('slug');

  const { 
    items, 
    addItem, 
    removeItem, 
    updateQuantity, 
    getTotal, 
    clearCart,
    orderType,
    setOrderType,
    restaurantId,
    tableNumber
  } = useCartStore();
  const { isAuthenticated, user } = useAuthStore();

  const [loading, setLoading] = useState(false);

  const handleProceedToCheckout = () => {
    if (items.length === 0) return;
    router.push(`/r/${slug}/checkout`);
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <header className="bg-white border-b p-4">
          <div className="max-w-md mx-auto flex items-center gap-2">
            <Link href={`/r/${slug}`}>
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <h1 className="font-semibold text-slate-900">Cart</h1>
          </div>
        </header>
        <div className="flex-1 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardContent className="pt-6 text-center">
              <Utensils className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-slate-900 mb-2">Your cart is empty</h2>
              <p className="text-slate-600 mb-4">Add some delicious items to get started</p>
              <Link href={`/r/${slug}`}>
                <Button className="bg-amber-500 hover:bg-amber-600 text-slate-900">
                  Browse Menu
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b p-4 sticky top-0 z-40">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link href={`/r/${slug}`}>
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <h1 className="font-semibold text-slate-900">Cart</h1>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={clearCart}
            className="text-red-500 hover:text-red-600"
          >
            Clear
          </Button>
        </div>
      </header>

      <main className="max-w-md mx-auto p-4 space-y-4">
        <Card>
          <CardContent className="p-4">
            <RadioGroup 
              value={orderType} 
              onValueChange={(value) => setOrderType(value as 'dine-in' | 'takeaway')}
              className="flex gap-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="dine-in" id="dine-in" />
                <Label htmlFor="dine-in">Dine In</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="takeaway" id="takeaway" />
                <Label htmlFor="takeaway">Takeaway</Label>
              </div>
            </RadioGroup>
          </CardContent>
        </Card>

        {tableNumber && orderType === 'dine-in' && (
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-slate-600">
                Order will be delivered to <span className="font-semibold text-slate-900">Table {tableNumber}</span>
              </p>
            </CardContent>
          </Card>
        )}

        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item._id}>
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  {item.image && (
                    <div className="w-16 h-16 relative rounded-lg overflow-hidden flex-shrink-0">
                      <Image 
                        src={item.image} 
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1">
                    <h3 className="font-medium text-slate-900">{item.name}</h3>
                    <p className="text-sm text-slate-500">₹{item.price}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="icon" 
                      className="h-8 w-8"
                      onClick={() => updateQuantity(item._id, item.quantity - 1)}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <span className="font-medium w-8 text-center">{item.quantity}</span>
                    <Button 
                      variant="outline" 
                      size="icon" 
                      className="h-8 w-8"
                      onClick={() => addItem({ ...item, quantity: 1 })}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t flex justify-between font-semibold">
                  <span>Subtotal</span>
                  <span>₹{item.price * item.quantity}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4">
        <div className="max-w-md mx-auto">
          <div className="flex justify-between mb-4">
            <span className="font-semibold text-lg">Total</span>
            <span className="font-semibold text-lg">₹{getTotal()}</span>
          </div>
          <Button 
            className="w-full bg-amber-500 hover:bg-amber-600 text-slate-900"
            onClick={handleProceedToCheckout}
            disabled={loading}
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Proceed to Checkout'}
          </Button>
        </div>
      </div>
    </div>
  );
}