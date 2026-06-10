'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Utensils, Users, ShoppingBag, DollarSign } from 'lucide-react';

interface Stats {
  totalRestaurants: number;
  totalOrders: number;
  activeRestaurants: number;
  suspendedRestaurants: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats>({
    totalRestaurants: 0,
    totalOrders: 0,
    activeRestaurants: 0,
    suspendedRestaurants: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/restaurants');
      const data = await response.json();
      
      if (data.restaurants) {
        setStats({
          totalRestaurants: data.restaurants.length,
          activeRestaurants: data.restaurants.filter((r: any) => r.status === 'active').length,
          suspendedRestaurants: data.restaurants.filter((r: any) => r.status === 'suspended').length,
          totalOrders: 0,
        });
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
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Admin Dashboard</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                <Utensils className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Total Restaurants</p>
                <p className="text-2xl font-bold text-slate-900">{stats.totalRestaurants}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <Utensils className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Active Restaurants</p>
                <p className="text-2xl font-bold text-slate-900">{stats.activeRestaurants}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <Utensils className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Suspended</p>
                <p className="text-2xl font-bold text-slate-900">{stats.suspendedRestaurants}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <ShoppingBag className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Total Orders</p>
                <p className="text-2xl font-bold text-slate-900">{stats.totalOrders}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-4">Platform Overview</h2>
            <p className="text-slate-600">
              Welcome to PalateCode Admin Panel. Manage all restaurants on your platform from here.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}