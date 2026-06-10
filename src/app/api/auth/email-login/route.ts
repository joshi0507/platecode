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
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
    }

    const user = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    if (!user || !user.hashedPassword) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const isValid = await bcrypt.compare(password, user.hashedPassword);
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        phone: user.phone,
        role: user.role,
        restaurantId: user.restaurantId,
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const restaurant = user.restaurantId
      ? await db.query.restaurants.findFirst({
          where: eq(restaurants.id, user.restaurantId),
        })
      : null;

    return NextResponse.json({
      token,
      user: {
        uid: user.id,
        email: user.email,
        phone: user.phone,
        name: user.name,
        role: user.role,
        restaurantId: user.restaurantId,
      },
      restaurant: restaurant
        ? {
            id: restaurant.id,
            name: restaurant.name,
            slug: restaurant.slug,
            logo: restaurant.logo,
          }
        : null,
    });
  } catch (error: any) {
    console.error('Email login error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}