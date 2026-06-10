'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, CheckCircle, Clock, Utensils } from 'lucide-react';
import { cn } from '@/lib/utils';

interface OrderItem {
  _id: string;
  menuItemName: string;
  quantity: number;
  price: number;
}

interface Order {
  _id: string;
  orderNumber: string;
  tableNumber?: string;
  status: string;
  orderType: string;
  totalAmount: number;
  estimatedTime: number;
  createdAt: string;
  items: OrderItem[];
  customerId: {
    name: string;
    phone: string;
  };
}

const statusSteps = ['placed', 'accepted', 'preparing', 'ready', 'served'];

export default function OrderSuccessPage() {
  const router = useRouter();
  const params = useParams();
  const slug = params.slug as string;
  const orderId = params.orderId as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (order && order.status !== 'served' && order.status !== 'cancelled') {
        fetchOrder();
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [order?.status]);

  const fetchOrder = async () => {
    try {
      const response = await fetch(`/api/orders/${orderId}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Order not found');
      }

      setOrder(data.order);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <Utensils className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-slate-900 mb-2">Order Not Found</h2>
            <p className="text-slate-600">{error || 'Something went wrong'}</p>
            <Link href={`/r/${slug}`}>
              <Button className="mt-4">Back to Menu</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentStatusIndex = statusSteps.indexOf(order.status);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b p-4">
        <div className="max-w-md mx-auto text-center">
          <h1 className="font-semibold text-slate-900">Order Confirmed!</h1>
        </div>
      </header>

      <main className="max-w-md mx-auto p-4 space-y-6">
        <div className="text-center py-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Thank You!</h2>
          <p className="text-slate-600">Your order has been placed successfully</p>
        </div>

        <Card>
          <CardContent className="p-4">
            <div className="flex justify-between items-center mb-4">
              <div>
                <p className="text-sm text-slate-500">Order Number</p>
                <p className="text-xl font-bold text-slate-900">{order.orderNumber}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-slate-500">Estimated Time</p>
                <p className="text-lg font-semibold text-amber-600 flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {order.estimatedTime} mins
                </p>
              </div>
            </div>
            {order.tableNumber && (
              <p className="text-sm text-slate-600">
                Table: <span className="font-medium">{order.tableNumber}</span>
              </p>
            )}
            <p className="text-sm text-slate-600">
              Type: <span className="font-medium capitalize">{order.orderType}</span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <h3 className="font-semibold text-slate-900 mb-4">Order Status</h3>
            <div className="flex justify-between items-center">
              {statusSteps.map((step, index) => (
                <div key={step} className="flex flex-col items-center">
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium",
                    index <= currentStatusIndex
                      ? "bg-amber-500 text-white"
                      : "bg-slate-200 text-slate-500"
                  )}>
                    {index + 1}
                  </div>
                  <span className={cn(
                    "text-xs mt-1 capitalize",
                    index <= currentStatusIndex ? "text-slate-900 font-medium" : "text-slate-500"
                  )}>
                    {step}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <h3 className="font-semibold text-slate-900 mb-4">Order Items</h3>
            <div className="space-y-2">
              {order.items.map((item) => (
                <div key={item._id} className="flex justify-between">
                  <span className="text-slate-600">{item.menuItemName} x {item.quantity}</span>
                  <span className="font-medium">₹{item.price * item.quantity}</span>
                </div>
              ))}
              <div className="border-t pt-2 flex justify-between font-semibold">
                <span>Total</span>
                <span>₹{order.totalAmount}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <Link href={`/r/${slug}`}>
            <Button variant="outline" className="w-full">
              Order More
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}