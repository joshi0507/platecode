import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { orders, orderItems, customers } from '@/lib/schema';
import { eq, and } from 'drizzle-orm';
import { generateOrderNumber } from '@/lib/utils';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const restaurantId = searchParams.get('restaurantId');
    const customerId = searchParams.get('customerId');
    const status = searchParams.get('status');

    if (!restaurantId) {
      return NextResponse.json({ error: 'Restaurant ID required' }, { status: 400 });
    }

    let whereClause: any = eq(orders.restaurantId, parseInt(restaurantId));

    if (customerId) {
      whereClause = and(whereClause, eq(orders.customerId, parseInt(customerId)));
    }
    if (status) {
      whereClause = and(whereClause, eq(orders.status, status as any));
    }

    const allOrders = await db.query.orders.findMany({
      where: whereClause,
      with: {
        customer: true,
        items: true,
      },
    });

    return NextResponse.json({ orders: allOrders });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { restaurantId, customerId, tableNumber, orderType, totalAmount, items, notes } = body;

    if (!restaurantId || !customerId || !orderType || !totalAmount || !items?.length) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const orderNumber = generateOrderNumber();

    const [order] = await db
      .insert(orders)
      .values({
        restaurantId: parseInt(restaurantId) as number,
        customerId: parseInt(customerId) as number,
        orderNumber,
        tableNumber,
        orderType: orderType as 'dine-in' | 'takeaway',
        totalAmount,
        notes,
        status: 'placed' as const,
      })
      .returning();

    const orderItemsData = items.map((item: any) => ({
      orderId: order.id,
      menuItemId: item._id,
      menuItemName: item.name,
      quantity: item.quantity,
      price: parseFloat(item.price),
    }));

    await db.insert(orderItems).values(orderItemsData);

    const existingCustomer = await db.query.customers.findFirst({
      where: eq(customers.id, parseInt(customerId)),
    });

    if (existingCustomer && existingCustomer.visitCount !== null && existingCustomer.totalOrders !== null) {
      await db
        .update(customers)
        .set({
          visitCount: existingCustomer.visitCount + 1,
          totalOrders: existingCustomer.totalOrders + 1,
          lastVisit: new Date(),
        })
        .where(eq(customers.id, parseInt(customerId)));
    }

    const populatedOrder = await db.query.orders.findFirst({
      where: eq(orders.id, order.id),
      with: {
        customer: true,
        items: true,
      },
    });

    return NextResponse.json({ order: populatedOrder }, { status: 201 });
  } catch (error: any) {
    console.error('Order creation error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}