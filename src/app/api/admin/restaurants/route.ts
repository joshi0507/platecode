import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { restaurants } from '@/lib/schema';

export async function GET() {
  try {
    const allRestaurants = await db.query.restaurants.findMany();
    return NextResponse.json({ restaurants: allRestaurants });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, slug, phone, email, address, description } = body;

    if (!name || !slug || !phone) {
      return NextResponse.json(
        { error: 'Name, slug, and phone required' },
        { status: 400 }
      );
    }

    const [restaurant] = await db
      .insert(restaurants)
      .values({
        name,
        slug: slug.toLowerCase().replace(/[^a-z0-9]/g, '-'),
        phone,
        email,
        address,
        description,
        status: 'active',
      })
      .returning();

    return NextResponse.json({ restaurant }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}