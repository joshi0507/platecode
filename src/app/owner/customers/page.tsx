'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Users, Calendar, Phone, Mail } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import { cn } from '@/lib/utils';

interface Customer {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  visitCount: number;
  totalOrders: number;
  lastVisit?: string;
  createdAt: string;
}

export default function CustomersPage() {
  const { user } = useAuthStore();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.restaurantId) {
      fetchCustomers();
    }
  }, [user?.restaurantId]);

  const fetchCustomers = async () => {
    try {
      const response = await fetch(`/api/customers?restaurantId=${user?.restaurantId}`);
      const data = await response.json();
      setCustomers(data.customers || []);
    } catch (error) {
      console.error('Failed to fetch customers:', error);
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
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Customers</h1>

      {customers.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center py-12">
            <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600">No customers yet</p>
            <p className="text-sm text-slate-500 mt-2">
              Customers will appear here after they place their first order
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid sm:grid-cols-3 gap-4 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                    <Users className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Total Customers</p>
                    <p className="text-2xl font-bold text-slate-900">{customers.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                    <Users className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Repeat Customers</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {customers.filter(c => c.visitCount > 1).length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Total Orders</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {customers.reduce((sum, c) => sum + c.totalOrders, 0)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Customer List</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-slate-500">Name</th>
                      <th className="text-left py-3 px-4 font-medium text-slate-500">Phone</th>
                      <th className="text-left py-3 px-4 font-medium text-slate-500">Email</th>
                      <th className="text-center py-3 px-4 font-medium text-slate-500">Visits</th>
                      <th className="text-center py-3 px-4 font-medium text-slate-500">Orders</th>
                      <th className="text-left py-3 px-4 font-medium text-slate-500">Last Visit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((customer) => (
                      <tr key={customer._id} className="border-b hover:bg-slate-50">
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-medium text-slate-900">{customer.name}</p>
                            {customer.visitCount > 1 && (
                              <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
                                Repeat
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-600">{customer.phone}</td>
                        <td className="py-3 px-4 text-slate-600">
                          {customer.email || '-'}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="font-medium">{customer.visitCount}</span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="font-medium">{customer.totalOrders}</span>
                        </td>
                        <td className="py-3 px-4 text-slate-600">
                          {customer.lastVisit 
                            ? new Date(customer.lastVisit).toLocaleDateString()
                            : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}