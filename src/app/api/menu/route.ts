import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { menuItems, categories } from '@/lib/schema';
import { eq } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const restaurantId = searchParams.get('restaurantId');
    const categoryId = searchParams.get('categoryId');

    if (!restaurantId) {
      return NextResponse.json({ error: 'Restaurant ID required' }, { status: 400 });
    }

    const query = db.query.menuItems.findMany({
      where: eq(menuItems.restaurantId, parseInt(restaurantId)),
    });

    const items = await query;
    const cats = await db.query.categories.findMany({
      where: eq(categories.restaurantId, parseInt(restaurantId)),
    });

    return NextResponse.json({ menuItems: items, categories: cats });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { restaurantId, categoryId, name, description, image, price, veg, available } = body;

    if (!restaurantId || !categoryId || !name || price === undefined) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const [menuItem] = await db
      .insert(menuItems)
      .values({
        restaurantId: parseInt(restaurantId) as number,
        categoryId: parseInt(categoryId) as number,
        name,
        description,
        image,
        price,
        veg: veg ?? true,
        available: available ?? true,
      })
      .returning();

    return NextResponse.json({ menuItem }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}