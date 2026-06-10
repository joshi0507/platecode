'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Check, X, ChefHat, Bell, Utensils } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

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
  status: 'placed' | 'accepted' | 'preparing' | 'ready' | 'served' | 'cancelled';
  orderType: string;
  totalAmount: number;
  createdAt: string;
  items: OrderItem[];
  customerId: {
    name: string;
    phone: string;
  };
}

const statusActions = {
  placed: ['accepted'],
  accepted: ['preparing'],
  preparing: ['ready'],
  ready: ['served'],
  served: [],
  cancelled: [],
};

export default function OrdersPage() {
  const { user } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  useEffect(() => {
    fetchOrders();
    
    const interval = setInterval(fetchOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await fetch(`/api/orders?restaurantId=${user?.restaurantId}`);
      const data = await response.json();
      setOrders(data.orders || []);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) throw new Error('Failed to update order');

      toast.success(`Order ${status}`);
      fetchOrders();
    } catch (error) {
      toast.error('Failed to update order');
    }
  };

  const filteredOrders = orders.filter(order => {
    if (filter === 'active') return ['placed', 'accepted', 'preparing', 'ready'].includes(order.status);
    if (filter === 'completed') return ['served', 'cancelled'].includes(order.status);
    return true;
  });

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      placed: 'bg-blue-100 text-blue-700',
      accepted: 'bg-cyan-100 text-cyan-700',
      preparing: 'bg-amber-100 text-amber-700',
      ready: 'bg-green-100 text-green-700',
      served: 'bg-purple-100 text-purple-700',
      cancelled: 'bg-red-100 text-red-700',
    };
    return variants[status] || 'bg-slate-100';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Orders</h1>
        <div className="flex gap-2">
          <Button 
            variant={filter === 'all' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => setFilter('all')}
          >
            All
          </Button>
          <Button 
            variant={filter === 'active' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => setFilter('active')}
          >
            Active
          </Button>
          <Button 
            variant={filter === 'completed' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => setFilter('completed')}
          >
            Completed
          </Button>
        </div>
      </div>

      {orders.filter(o => ['placed', 'accepted', 'preparing'].includes(o.status)).length > 0 && (
        <div className="mb-6">
          <div className="flex items-center gap-2 text-amber-600">
            <Bell className="w-5 h-5" />
            <span className="font-medium">
              {orders.filter(o => o.status === 'placed').length} new order(s)!
            </span>
          </div>
        </div>
      )}

      {filteredOrders.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center py-12">
            <Utensils className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600">No orders yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <Card key={order._id}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{order.orderNumber}</CardTitle>
                    <p className="text-sm text-slate-500">
                      {order.customerId?.name} • {order.customerId?.phone}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge className={getStatusBadge(order.status)}>
                      {order.status}
                    </Badge>
                    <p className="text-xs text-slate-500 mt-1">
                      {new Date(order.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {order.tableNumber && (
                      <span className="text-sm bg-slate-100 px-3 py-1 rounded-full">
                        Table {order.tableNumber}
                      </span>
                    )}
                    <span className="text-sm bg-slate-100 px-3 py-1 rounded-full capitalize">
                      {order.orderType}
                    </span>
                  </div>

                  <div className="border-t pt-3">
                    <p className="text-sm font-medium text-slate-700 mb-2">Items:</p>
                    <div className="space-y-1">
                      {order.items.map((item) => (
                        <div key={item._id} className="flex justify-between text-sm">
                          <span className="text-slate-600">
                            {item.quantity}x {item.menuItemName}
                          </span>
                          <span>₹{item.price * item.quantity}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t">
                    <span className="font-semibold">Total: ₹{order.totalAmount}</span>
                    <div className="flex gap-2">
                      {order.status === 'placed' && (
                        <>
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                            onClick={() => updateOrderStatus(order._id, 'accepted')}
                          >
                            <Check className="w-4 h-4 mr-1" /> Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => updateOrderStatus(order._id, 'cancelled')}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                      {order.status === 'accepted' && (
                        <Button
                          size="sm"
                          className="bg-amber-500 hover:bg-amber-600"
                          onClick={() => updateOrderStatus(order._id, 'preparing')}
                        >
                          <ChefHat className="w-4 h-4 mr-1" /> Start Preparing
                        </Button>
                      )}
                      {order.status === 'preparing' && (
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => updateOrderStatus(order._id, 'ready')}
                        >
                          <Utensils className="w-4 h-4 mr-1" /> Mark Ready
                        </Button>
                      )}
                      {order.status === 'ready' && (
                        <Button
                          size="sm"
                          className="bg-purple-600 hover:bg-purple-700"
                          onClick={() => updateOrderStatus(order._id, 'served')}
                        >
                          <Check className="w-4 h-4 mr-1" /> Mark Served
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}