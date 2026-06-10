import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { restaurants } from '@/lib/schema';
import { eq } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');
    const id = searchParams.get('id');

    let restaurant;
    if (slug) {
      restaurant = await db.query.restaurants.findFirst({
        where: eq(restaurants.slug, slug),
      });
    } else if (id) {
      restaurant = await db.query.restaurants.findFirst({
        where: eq(restaurants.id, parseInt(id)),
      });
    } else {
      return NextResponse.json({ error: 'Slug or ID required' }, { status: 400 });
    }

    if (!restaurant) {
      return NextResponse.json(
        { error: 'Restaurant not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ restaurant });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}