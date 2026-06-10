import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { tables, restaurants } from '@/lib/schema';
import { eq } from 'drizzle-orm';
import QRCode from 'qrcode';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const table = await db.query.tables.findFirst({
      where: eq(tables.id, parseInt(id)),
    });

    if (!table) {
      return NextResponse.json({ error: 'Table not found' }, { status: 404 });
    }

    return NextResponse.json({ table });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { tableNumber, capacity, status } = body;

    const updateData: any = {};
    if (tableNumber) {
      updateData.tableNumber = tableNumber;
      const table = await db.query.tables.findFirst({
        where: eq(tables.id, parseInt(id)),
      });
      if (table) {
        const restaurant = await db.query.restaurants.findFirst({
          where: eq(restaurants.id, table.restaurantId),
        });
        if (restaurant) {
          const qrUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:4000'}/r/${restaurant.slug}/table-${tableNumber}`;
          const qrCode = await QRCode.toDataURL(qrUrl, {
            width: 300,
            margin: 2,
            color: { dark: '#0F172A', light: '#FFFFFF' },
          });
          updateData.qrUrl = qrUrl;
          updateData.qrCode = qrCode;
        }
      }
    }
    if (capacity) updateData.capacity = capacity;
    if (status) updateData.status = status;

    const [table] = await db
      .update(tables)
      .set(updateData)
      .where(eq(tables.id, parseInt(id)))
      .returning();

    if (!table) {
      return NextResponse.json({ error: 'Table not found' }, { status: 404 });
    }

    return NextResponse.json({ table });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const [table] = await db
      .delete(tables)
      .where(eq(tables.id, parseInt(id)))
      .returning();

    if (!table) {
      return NextResponse.json({ error: 'Table not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Table deleted' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}