'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, ShoppingBag, Users, DollarSign, Clock } from 'lucide-react';
import { useAuthStore } from '@/store/auth';

interface Stats {
  todayOrders: number;
  todayRevenue: number;
  activeOrders: number;
  totalCustomers: number;
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<Stats>({
    todayOrders: 0,
    todayRevenue: 0,
    activeOrders: 0,
    totalCustomers: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const ordersResponse = await fetch(`/api/orders?restaurantId=${user?.restaurantId}`);
      const ordersData = await ordersResponse.json();

      if (ordersData.orders) {
        const todayOrders = ordersData.orders.filter((o: any) => 
          new Date(o.createdAt) >= today
        );
        const activeOrders = ordersData.orders.filter((o: any) => 
          ['placed', 'accepted', 'preparing'].includes(o.status)
        );
        const revenue = todayOrders.reduce((sum: number, o: any) => sum + o.totalAmount, 0);

        setStats({
          todayOrders: todayOrders.length,
          todayRevenue: revenue,
          activeOrders: activeOrders.length,
          totalCustomers: 0,
        });
      }

      const customersResponse = await fetch(`/api/customers?restaurantId=${user?.restaurantId}`);
      const customersData = await customersResponse.json();

      if (customersData.customers) {
        setStats(prev => ({ ...prev, totalCustomers: customersData.customers.length }));
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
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
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Dashboard</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                <ShoppingBag className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Today's Orders</p>
                <p className="text-2xl font-bold text-slate-900">{stats.todayOrders}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Today's Revenue</p>
                <p className="text-2xl font-bold text-slate-900">₹{stats.todayRevenue}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Active Orders</p>
                <p className="text-2xl font-bold text-slate-900">{stats.activeOrders}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Total Customers</p>
                <p className="text-2xl font-bold text-slate-900">{stats.totalCustomers}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-3 gap-4">
              <a href="/owner/menu" className="p-4 border rounded-lg hover:bg-slate-50 transition-colors">
                <p className="font-medium text-slate-900">Manage Menu</p>
                <p className="text-sm text-slate-500">Add or edit menu items</p>
              </a>
              <a href="/owner/tables" className="p-4 border rounded-lg hover:bg-slate-50 transition-colors">
                <p className="font-medium text-slate-900">QR Codes</p>
                <p className="text-sm text-slate-500">Generate table QR codes</p>
              </a>
              <a href="/owner/orders" className="p-4 border rounded-lg hover:bg-slate-50 transition-colors">
                <p className="font-medium text-slate-900">View Orders</p>
                <p className="text-sm text-slate-500">Track customer orders</p>
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}