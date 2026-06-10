'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Loader2, Plus, Edit, Trash2, Leaf, Utensils, GripVertical } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import { toast } from 'sonner';

interface Category {
  _id: string;
  name: string;
  description?: string;
  isActive: boolean;
}

interface MenuItem {
  _id: string;
  categoryId: string;
  name: string;
  description?: string;
  image?: string;
  price: number;
  veg: boolean;
  available: boolean;
}

export default function MenuPage() {
  const { user } = useAuthStore();
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [itemDialogOpen, setItemDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('');

  const [categoryForm, setCategoryForm] = useState({ name: '', description: '' });
  const [itemForm, setItemForm] = useState({
    name: '',
    description: '',
    image: '',
    price: '',
    veg: true,
    available: true,
  });

  useEffect(() => {
    if (user?.restaurantId) {
      fetchData();
    }
  }, [user?.restaurantId]);

  const fetchData = async () => {
    try {
      const [catRes, menuRes] = await Promise.all([
        fetch(`/api/menu/categories?restaurantId=${user?.restaurantId}`),
        fetch(`/api/menu?restaurantId=${user?.restaurantId}`),
      ]);

      const catData = await catRes.json();
      const menuData = await menuRes.json();

      setCategories(catData.categories || []);
      setMenuItems(menuData.menuItems || []);

      if (catData.categories?.length > 0 && !selectedCategory) {
        setSelectedCategory(catData.categories[0]._id);
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCategory = async () => {
    if (!categoryForm.name || !user?.restaurantId) return;

    try {
      const response = await fetch('/api/menu/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          restaurantId: user.restaurantId,
          ...categoryForm,
        }),
      });

      if (!response.ok) throw new Error('Failed to create category');

      toast.success('Category created');
      setCategoryDialogOpen(false);
      setCategoryForm({ name: '', description: '' });
      fetchData();
    } catch (error) {
      toast.error('Failed to create category');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Delete this category? All menu items in this category will also be deleted.')) return;

    try {
      await fetch(`/api/menu/categories/${id}`, { method: 'DELETE' });
      toast.success('Category deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete category');
    }
  };

  const handleCreateItem = async () => {
    if (!itemForm.name || !itemForm.price || !selectedCategory || !user?.restaurantId) return;

    try {
      const response = await fetch('/api/menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          restaurantId: user.restaurantId,
          categoryId: selectedCategory,
          name: itemForm.name,
          description: itemForm.description,
          image: itemForm.image,
          price: parseFloat(itemForm.price),
          veg: itemForm.veg,
          available: itemForm.available,
        }),
      });

      if (!response.ok) throw new Error('Failed to create item');

      toast.success('Item created');
      setItemDialogOpen(false);
      setItemForm({ name: '', description: '', image: '', price: '', veg: true, available: true });
      fetchData();
    } catch (error) {
      toast.error('Failed to create item');
    }
  };

  const handleUpdateItem = async () => {
    if (!editingItem || !itemForm.name || !itemForm.price) return;

    try {
      const response = await fetch(`/api/menu/${editingItem._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: itemForm.name,
          description: itemForm.description,
          image: itemForm.image,
          price: parseFloat(itemForm.price),
          veg: itemForm.veg,
          available: itemForm.available,
        }),
      });

      if (!response.ok) throw new Error('Failed to update item');

      toast.success('Item updated');
      setEditingItem(null);
      setItemDialogOpen(false);
      setItemForm({ name: '', description: '', image: '', price: '', veg: true, available: true });
      fetchData();
    } catch (error) {
      toast.error('Failed to update item');
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!confirm('Delete this item?')) return;

    try {
      await fetch(`/api/menu/${id}`, { method: 'DELETE' });
      toast.success('Item deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete item');
    }
  };

  const handleToggleAvailability = async (item: MenuItem) => {
    try {
      await fetch(`/api/menu/${item._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ available: !item.available }),
      });
      fetchData();
    } catch (error) {
      toast.error('Failed to update item');
    }
  };

  const openEditItem = (item: MenuItem) => {
    setEditingItem(item);
    setItemForm({
      name: item.name,
      description: item.description || '',
      image: item.image || '',
      price: item.price.toString(),
      veg: item.veg,
      available: item.available,
    });
    setItemDialogOpen(true);
  };

  const getItemsForCategory = (categoryId: string) => {
    return menuItems.filter(item => item.categoryId === categoryId);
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
        <h1 className="text-2xl font-bold text-slate-900">Menu Management</h1>
        <div className="flex gap-2">
          <Dialog open={categoryDialogOpen} onOpenChange={setCategoryDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Plus className="w-4 h-4 mr-2" /> Add Category
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Category</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Name</Label>
                  <Input
                    value={categoryForm.name}
                    onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                    placeholder="Category name"
                  />
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea
                    value={categoryForm.description}
                    onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                    placeholder="Optional description"
                  />
                </div>
                <Button onClick={handleCreateCategory} className="w-full">
                  Create Category
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={itemDialogOpen} onOpenChange={setItemDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                className="bg-amber-500 hover:bg-amber-600"
                disabled={!selectedCategory}
                onClick={() => {
                  setEditingItem(null);
                  setItemForm({ name: '', description: '', image: '', price: '', veg: true, available: true });
                }}
              >
                <Plus className="w-4 h-4 mr-2" /> Add Item
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingItem ? 'Edit Item' : 'Add Menu Item'}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Name *</Label>
                  <Input
                    value={itemForm.name}
                    onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                    placeholder="Item name"
                  />
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea
                    value={itemForm.description}
                    onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
                    placeholder="Item description"
                  />
                </div>
                <div>
                  <Label>Image URL</Label>
                  <Input
                    value={itemForm.image}
                    onChange={(e) => setItemForm({ ...itemForm, image: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <Label>Price *</Label>
                  <Input
                    type="number"
                    value={itemForm.price}
                    onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
                    placeholder="0"
                  />
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={itemForm.veg}
                      onCheckedChange={(checked) => setItemForm({ ...itemForm, veg: checked })}
                    />
                    <Label>Veg</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={itemForm.available}
                      onCheckedChange={(checked) => setItemForm({ ...itemForm, available: checked })}
                    />
                    <Label>Available</Label>
                  </div>
                </div>
                <Button 
                  onClick={editingItem ? handleUpdateItem : handleCreateItem} 
                  className="w-full bg-amber-500 hover:bg-amber-600"
                >
                  {editingItem ? 'Update Item' : 'Add Item'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {categories.map((category) => (
                  <div
                    key={category._id}
                    onClick={() => setSelectedCategory(category._id)}
                    className={`p-3 rounded-lg cursor-pointer transition-colors ${
                      selectedCategory === category._id
                        ? 'bg-amber-100 border border-amber-500'
                        : 'hover:bg-slate-50 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{category.name}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteCategory(category._id);
                        }}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                    <p className="text-sm text-slate-500">
                      {getItemsForCategory(category._id).length} items
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-3">
          {selectedCategory ? (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">
                {categories.find(c => c._id === selectedCategory)?.name}
              </h2>
              {getItemsForCategory(selectedCategory).length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center text-slate-500">
                    No items in this category. Add some items to get started.
                  </CardContent>
                </Card>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {getItemsForCategory(selectedCategory).map((item) => (
                    <Card key={item._id}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Badge variant={item.veg ? 'secondary' : 'destructive'} className="text-xs">
                              {item.veg ? <Leaf className="w-3 h-3" /> : <Utensils className="w-3 h-3" />}
                            </Badge>
                            {!item.available && (
                              <Badge variant="outline" className="text-xs">Unavailable</Badge>
                            )}
                          </div>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="sm" onClick={() => openEditItem(item)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDeleteItem(item._id)}>
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        </div>
                        <h3 className="font-medium text-slate-900">{item.name}</h3>
                        {item.description && (
                          <p className="text-sm text-slate-500 mt-1">{item.description}</p>
                        )}
                        <div className="flex items-center justify-between mt-3">
                          <span className="font-semibold">₹{item.price}</span>
                          <Button
                            size="sm"
                            variant={item.available ? 'outline' : 'default'}
                            onClick={() => handleToggleAvailability(item)}
                          >
                            {item.available ? 'Disable' : 'Enable'}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-slate-500">
                Select a category to view items
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}