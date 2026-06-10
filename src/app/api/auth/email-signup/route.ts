import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { users, restaurants } from '@/lib/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'palatecode-secret-key-2024';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, name, role = 'owner', restaurantName, restaurantPhone } = body;
    console.log(password)
    console.log(typeof password)

    if (!email || !password || !name) {
      return NextResponse.json({ error: 'Email, password and name required' }, { status: 400 });
    }
    // Check if email already exists
    const existing = await db.query.users.findFirst({ where: eq(users.email, email) });
    if (existing) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [newUser] = await db
      .insert(users)
      .values({
        email,
        name,
        role: role as 'owner' | 'admin',
        phone: null,
        hashedPassword,
        status: 'active' as const,
      })
      .returning();

    let user = newUser;

    // If owner, create a restaurant and link
    if (role === 'owner' && restaurantName && restaurantPhone) {
      const slug = restaurantName
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-');
      const existingRestaurant = await db.query.restaurants.findFirst({ where: eq(restaurants.slug, slug) });
      let finalSlug = slug;
      if (existingRestaurant) finalSlug = `${slug}-${Date.now()}`;
      const [rest] = await db
        .insert(restaurants)
        .values({ name: restaurantName, slug: finalSlug, phone: restaurantPhone, status: 'active' })
        .returning();
      await db.update(users).set({ restaurantId: rest.id }).where(eq(users.id, user.id));
      user.restaurantId = rest.id;
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role, restaurantId: user.restaurantId },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return NextResponse.json({ token, user: { uid: user.id, email: user.email, name: user.name, role: user.role, restaurantId: user.restaurantId } });
  } catch (error: any) {
    console.error('Email signup error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}