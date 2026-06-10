import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { categories } from '@/lib/schema';
import { eq } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const restaurantId = searchParams.get('restaurantId');

    if (!restaurantId) {
      return NextResponse.json({ error: 'Restaurant ID required' }, { status: 400 });
    }

    const cats = await db.query.categories.findMany({
      where: eq(categories.restaurantId, parseInt(restaurantId)),
      orderBy: categories.sortOrder,
    });

    return NextResponse.json({ categories: cats });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { restaurantId, name, description, image } = body;

    if (!restaurantId || !name) {
      return NextResponse.json(
        { error: 'Restaurant ID and name required' },
        { status: 400 }
      );
    }

    const [category] = await db
      .insert(categories)
      .values({
        restaurantId: parseInt(restaurantId),
        name,
        description,
        image,
        sortOrder: 0,
        isActive: true,
      })
      .returning();

    return NextResponse.json({ category }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}