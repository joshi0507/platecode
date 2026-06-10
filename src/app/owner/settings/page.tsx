'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Save } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import { toast } from 'sonner';

interface Restaurant {
  _id: string;
  name: string;
  slug: string;
  phone: string;
  email?: string;
  address?: string;
  description?: string;
  logo?: string;
}

export default function SettingsPage() {
  const { user } = useAuthStore();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    address: '',
    description: '',
    logo: '',
  });

  useEffect(() => {
    if (user?.restaurantId) {
      fetchRestaurant();
    }
  }, [user?.restaurantId]);

  const fetchRestaurant = async () => {
    try {
      const response = await fetch(`/api/restaurants?id=${user?.restaurantId}`);
      const data = await response.json();
      
      if (data.restaurant) {
        setRestaurant(data.restaurant);
        setForm({
          name: data.restaurant.name || '',
          email: data.restaurant.email || '',
          address: data.restaurant.address || '',
          description: data.restaurant.description || '',
          logo: data.restaurant.logo || '',
        });
      }
    } catch (error) {
      console.error('Failed to fetch restaurant:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!restaurant?._id) return;

    setSaving(true);
    try {
      const response = await fetch(`/api/admin/restaurants/${restaurant._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (!response.ok) throw new Error('Failed to save');

      toast.success('Settings saved');
      fetchRestaurant();
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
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
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Restaurant Settings</h1>

      <div className="max-w-2xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Restaurant Name</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <Label>Slug</Label>
              <Input value={restaurant?.slug || ''} disabled />
              <p className="text-xs text-slate-500 mt-1">
                Your menu URL: {typeof window !== 'undefined' ? window.location.origin : ''}/r/{restaurant?.slug}
              </p>
            </div>
            <div>
              <Label>Phone</Label>
              <Input value={restaurant?.phone || ''} disabled />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="restaurant@example.com"
              />
            </div>
            <div>
              <Label>Address</Label>
              <Input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Restaurant address"
              />
            </div>
            <div>
              <Label>Description</Label>
              <Input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Short description"
              />
            </div>
            <div>
              <Label>Logo URL</Label>
              <Input
                value={form.logo}
                onChange={(e) => setForm({ ...form, logo: e.target.value })}
                placeholder="https://..."
              />
            </div>
            <Button 
              onClick={handleSave} 
              className="bg-amber-500 hover:bg-amber-600"
              disabled={saving}
            >
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save Changes
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}