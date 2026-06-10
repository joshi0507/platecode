"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter, useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  ShoppingCart,
  Plus,
  Minus,
  ChevronLeft,
  Leaf,
  Utensils,
  X,
  Loader2,
} from "lucide-react";
import { useCartStore } from "@/store/cart";
import { cn } from "@/lib/utils";

interface MenuItem {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  price: number;
  veg: boolean;
  available: boolean;
}

interface Category {
  _id: string;
  name: string;
  menuItems?: MenuItem[];
}

interface Restaurant {
  _id: string;
  name: string;
  slug: string; 
  logo?: string;
}

function MenuContent() {
  const router = useRouter();
  const searchParams = useParams();
  const slug = searchParams.slug as string;
  console.log(slug)
  const tableParam = searchParams.get("table");
  const tableNumber = tableParam?.replace("table-", "") || null;

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("");
  const [showCart, setShowCart] = useState(false);

  const {
    items,
    addItem,
    removeItem,
    updateQuantity,
    getTotal,
    clearCart,
    setRestaurant: setCartRestaurant,
    setTableNumber: setCartTableNumber,
    orderType,
    setOrderType,
  } = useCartStore();

  useEffect(() => {
    if (slug) {
      console.log("yes here");
      fetchRestaurant();
    }
  }, [slug]);

  useEffect(() => {
    if (restaurant?._id) {
      setCartRestaurant(restaurant._id, restaurant.slug);
    }
  }, [restaurant]);

  useEffect(() => {
    if (tableNumber) {
      setCartTableNumber(tableNumber);
    }
  }, [tableNumber]);

  const fetchRestaurant = async () => {
    try {
      console.log("fetching");
      const response = await fetch(`/api/restaurants?slug=${slug}`);
      const data = await response.json();
      console.log(data);
      if (!response.ok) {
        throw new Error(data.error || "Restaurant not found");
      }

      setRestaurant(data.restaurant);

      const menuResponse = await fetch(
        `/api/menu?restaurantId=${data.restaurant._id}`,
      );
      const menuData = await menuResponse.json();

      setCategories(menuData.categories);
      setMenuItems(menuData.menuItems);

      if (menuData.categories.length > 0) {
        setActiveCategory(menuData.categories[0]._id);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredItems = (categoryId: string) => {
    return menuItems.filter((item) => {
      const category = categories.find((c) => c._id === categoryId);
      return category && menuItems.some((m) => m._id === item._id);
    });
  };

  const getItemsForCategory = (categoryId: string) => {
    return menuItems.filter((item: any) => item.categoryId === categoryId);
  };

  const handleAddToCart = (item: MenuItem) => {
    addItem({
      _id: item._id,
      name: item.name,
      price: item.price,
      quantity: 1,
      image: item.image,
    });
  };

  const getItemQuantity = (itemId: string) => {
    const item = items.find((i) => i._id === itemId);
    return item?.quantity || 0;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <Utensils className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-slate-900 mb-2">
              Restaurant Not Found
            </h2>
            <p className="text-slate-600">{error}</p>
            <Link href="/">
              <Button className="mt-4">Go Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-md mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {restaurant?.logo ? (
                <Image
                  src={restaurant.logo}
                  alt={restaurant.name}
                  width={40}
                  height={40}
                  className="rounded-lg"
                />
              ) : (
                <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                  <Utensils className="w-5 h-5 text-amber-600" />
                </div>
              )}
              <div>
                <h1 className="font-semibold text-slate-900">
                  {restaurant?.name}
                </h1>
                {tableNumber && (
                  <p className="text-xs text-slate-500">Table {tableNumber}</p>
                )}
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="relative"
              onClick={() => setShowCart(true)}>
              <ShoppingCart className="w-5 h-5" />
              {items.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-amber-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {items.length}
                </span>
              )}
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-md mx-auto px-4 py-4">
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
          {categories.map((category) => (
            <button
              key={category._id}
              onClick={() => setActiveCategory(category._id)}
              className={cn(
                "flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors",
                activeCategory === category._id
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-600 border border-slate-200 hover:border-slate-300",
              )}>
              {category.name}
            </button>
          ))}
        </div>
      </div>

      <main className="max-w-md mx-auto px-4 space-y-6">
        {categories.map((category) => (
          <section key={category._id}>
            <h2 className="font-semibold text-lg text-slate-900 mb-4">
              {category.name}
            </h2>
            <div className="space-y-4">
              {getItemsForCategory(category._id).map((item) => (
                <Card
                  key={item._id}
                  className={cn(!item.available && "opacity-50")}>
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge
                            variant={item.veg ? "secondary" : "destructive"}
                            className="text-xs">
                            {item.veg ? (
                              <>
                                <Leaf className="w-3 h-3 mr-1" />
                                Veg
                              </>
                            ) : (
                              <>
                                <Utensils className="w-3 h-3 mr-1" />
                                Non-Veg
                              </>
                            )}
                          </Badge>
                          {!item.available && (
                            <Badge variant="outline" className="text-xs">
                              Unavailable
                            </Badge>
                          )}
                        </div>
                        <h3 className="font-medium text-slate-900">
                          {item.name}
                        </h3>
                        {item.description && (
                          <p className="text-sm text-slate-500 mt-1 line-clamp-2">
                            {item.description}
                          </p>
                        )}
                        <p className="font-semibold text-slate-900 mt-2">
                          ₹{item.price}
                        </p>
                      </div>
                      {item.image && (
                        <div className="w-24 h-24 relative rounded-lg overflow-hidden flex-shrink-0">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                    </div>
                    {item.available && (
                      <div className="mt-3 flex items-center justify-between">
                        {getItemQuantity(item._id) > 0 ? (
                          <div className="flex items-center gap-3">
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() =>
                                updateQuantity(
                                  item._id,
                                  getItemQuantity(item._id) - 1,
                                )
                              }>
                              <Minus className="w-4 h-4" />
                            </Button>
                            <span className="font-medium w-8 text-center">
                              {getItemQuantity(item._id)}
                            </span>
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => addItem({ ...item, quantity: 1 })}>
                              <Plus className="w-4 h-4" />
                            </Button>
                          </div>
                        ) : (
                          <Button
                            size="sm"
                            className="bg-amber-500 hover:bg-amber-600 text-slate-900"
                            onClick={() => handleAddToCart(item)}>
                            <Plus className="w-4 h-4 mr-1" /> Add
                          </Button>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        ))}
      </main>

      {items.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4">
          <div className="max-w-md mx-auto flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">
                {items.length} item{items.length > 1 ? "s" : ""}
              </p>
              <p className="font-semibold text-slate-900">₹{getTotal()}</p>
            </div>
            <Button
              className="bg-slate-900 hover:bg-slate-800 text-white"
              onClick={() => router.push(`/r/${slug}/cart`)}>
              View Cart
            </Button>
          </div>
        </div>
      )}

      {showCart && (
        <div
          className="fixed inset-0 bg-black/50 z-50"
          onClick={() => setShowCart(false)}>
          <div
            className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl p-6"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg">Your Cart</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowCart(false)}>
                <X className="w-5 h-5" />
              </Button>
            </div>
            {items.length === 0 ? (
              <p className="text-center text-slate-500 py-8">
                Your cart is empty
              </p>
            ) : (
              <>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {items.map((item) => (
                    <div
                      key={item._id}
                      className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-slate-500">
                          ₹{item.price} x {item.quantity}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() =>
                            updateQuantity(item._id, item.quantity - 1)
                          }>
                          <Minus className="w-4 h-4" />
                        </Button>
                        <span className="font-medium w-8 text-center">
                          {item.quantity}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => addItem({ ...item, quantity: 1 })}>
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="border-t mt-4 pt-4">
                  <div className="flex justify-between font-semibold text-lg mb-4">
                    <span>Total</span>
                    <span>₹{getTotal()}</span>
                  </div>
                  <Button
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white"
                    onClick={() => router.push(`/r/${slug}/cart`)}>
                    Proceed to Checkout
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function MenuPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
        </div>
      }>
      <MenuContent />
    </Suspense>
  );
}
