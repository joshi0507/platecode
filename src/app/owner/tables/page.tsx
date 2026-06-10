'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Loader2, Plus, Trash2, Download, QrCode } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import { toast } from 'sonner';
import Image from 'next/image';

interface Table {
  _id: string;
  tableNumber: string;
  qrCode?: string;
  qrUrl?: string;
  capacity: number;
  status: string;
}

export default function TablesPage() {
  const { user } = useAuthStore();
  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [tableNumber, setTableNumber] = useState('');
  const [capacity, setCapacity] = useState('4');

  useEffect(() => {
    if (user?.restaurantId) {
      fetchTables();
    }
  }, [user?.restaurantId]);

  const fetchTables = async () => {
    try {
      const response = await fetch(`/api/tables?restaurantId=${user?.restaurantId}`);
      const data = await response.json();
      setTables(data.tables || []);
    } catch (error) {
      console.error('Failed to fetch tables:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTable = async () => {
    if (!tableNumber || !user?.restaurantId) return;

    try {
      const response = await fetch('/api/tables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          restaurantId: user.restaurantId,
          tableNumber,
          capacity: parseInt(capacity) || 4,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to create table');
      }

      toast.success('Table created with QR code');
      setDialogOpen(false);
      setTableNumber('');
      setCapacity('4');
      fetchTables();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleDeleteTable = async (id: string) => {
    if (!confirm('Delete this table?')) return;

    try {
      await fetch(`/api/tables/${id}`, { method: 'DELETE' });
      toast.success('Table deleted');
      fetchTables();
    } catch (error) {
      toast.error('Failed to delete table');
    }
  };

  const downloadQR = (qrCode: string, tableNumber: string) => {
    const link = document.createElement('a');
    link.href = qrCode;
    link.download = `table-${tableNumber}-qr.png`;
    link.click();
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
        <h1 className="text-2xl font-bold text-slate-900">Table Management</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-amber-500 hover:bg-amber-600">
              <Plus className="w-4 h-4 mr-2" /> Add Table
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Table</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Table Number *</Label>
                <Input
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="e.g., 1, 2, A1, Table 1"
                />
              </div>
              <div>
                <Label>Capacity</Label>
                <Input
                  type="number"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  placeholder="4"
                />
              </div>
              <Button onClick={handleCreateTable} className="w-full bg-amber-500 hover:bg-amber-600">
                Create Table & Generate QR
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {tables.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center py-12">
            <QrCode className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600 mb-4">No tables created yet</p>
            <p className="text-sm text-slate-500">
              Add tables and generate QR codes for customers to scan
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {tables.map((table) => (
            <Card key={table._id}>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Table {table.tableNumber}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col items-center">
                  {table.qrCode ? (
                    <div className="mb-4 p-2 bg-white rounded-lg">
                      <Image
                        src={table.qrCode}
                        alt={`Table ${table.tableNumber} QR`}
                        width={200}
                        height={200}
                        className="w-full h-auto"
                      />
                    </div>
                  ) : (
                    <div className="w-[200px] h-[200px] bg-slate-100 rounded-lg flex items-center justify-center mb-4">
                      <QrCode className="w-12 h-12 text-slate-300" />
                    </div>
                  )}
                  
                  <p className="text-sm text-slate-500 mb-2">
                    Capacity: {table.capacity} persons
                  </p>
                  
                  <div className="flex gap-2 w-full">
                    {table.qrCode && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => downloadQR(table.qrCode!, table.tableNumber)}
                      >
                        <Download className="w-4 h-4 mr-1" /> Download
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteTable(table._id)}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>How it works</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal list-inside space-y-2 text-slate-600">
            <li>Create a table with a unique number</li>
            <li>Download the QR code and print it</li>
            <li>Place the QR code on the table</li>
            <li>Customers scan the QR to view your menu and place orders</li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}