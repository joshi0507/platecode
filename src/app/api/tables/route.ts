import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { tables, restaurants } from '@/lib/schema';
import { eq } from 'drizzle-orm';
import QRCode from 'qrcode';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const restaurantId = searchParams.get('restaurantId');

    if (!restaurantId) {
      return NextResponse.json({ error: 'Restaurant ID required' }, { status: 400 });
    }

    const allTables = await db.query.tables.findMany({
      where: eq(tables.restaurantId, parseInt(restaurantId)),
      orderBy: tables.tableNumber,
    });

    return NextResponse.json({ tables: allTables });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { restaurantId, tableNumber, capacity } = body;

    if (!restaurantId || !tableNumber) {
      return NextResponse.json(
        { error: 'Restaurant ID and table number required' },
        { status: 400 }
      );
    }

    const restaurant = await db.query.restaurants.findFirst({
      where: eq(restaurants.id, parseInt(restaurantId)),
    });

    if (!restaurant) {
      return NextResponse.json(
        { error: 'Restaurant not found' },
        { status: 404 }
      );
    }

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:4000';
    const qrUrl = `${baseUrl}/r/${restaurant.slug}/table-${tableNumber}`;

    const qrCodeDataUrl = await QRCode.toDataURL(qrUrl, {
      width: 300,
      margin: 2,
      color: {
        dark: '#0F172A',
        light: '#FFFFFF',
      },
    });

    const [table] = await db
      .insert(tables)
      .values({
        restaurantId: parseInt(restaurantId),
        tableNumber,
        qrUrl,
        qrCode: qrCodeDataUrl,
        capacity: capacity || 4,
      })
      .returning();

    return NextResponse.json({ table }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}