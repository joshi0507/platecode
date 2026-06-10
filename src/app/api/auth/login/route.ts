import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { users, restaurants } from '@/lib/schema';
import { eq } from 'drizzle-orm';
import { auth as firebaseAuth } from '@/lib/firebase-admin';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'palatecode-secret-key-2024';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { idToken, name, role, restaurantName, restaurantPhone } = body;

    if (!idToken) {
      return NextResponse.json({ error: 'ID token required' }, { status: 400 });
    }

    const decodedToken = await firebaseAuth.verifyIdToken(idToken);
    const phone = decodedToken.phone_number;

    let user = await db.query.users.findFirst({
      where: eq(users.phone, phone!),
    });

    if (!user) {
      const [newUser] = await db
        .insert(users)
        .values({
          phone: phone!,
          name: name || '',
          role: (role || 'owner') as 'owner' | 'admin',
          status: 'active' as const,
        })
        .returning();

      user = newUser;

      if (role === 'owner' && restaurantName && restaurantPhone) {
        const slug = restaurantName
          .toLowerCase()
          .replace(/[^a-z0-9]/g, '-')
          .replace(/-+/g, '-');

        const existingRestaurant = await db.query.restaurants.findFirst({
          where: eq(restaurants.slug, slug),
        });

        let finalSlug = slug;
        if (existingRestaurant) {
          finalSlug = `${slug}-${Date.now()}`;
        }

        const [restaurant] = await db
          .insert(restaurants)
          .values({
            name: restaurantName,
            slug: finalSlug,
            phone: restaurantPhone,
            status: 'active',
          })
          .returning();

        await db
          .update(users)
          .set({ restaurantId: restaurant.id })
          .where(eq(users.id, user.id));

        user.restaurantId = restaurant.id;
      }
    }

    const token = jwt.sign(
      {
        userId: user.id,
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
    console.error('Auth error:', error);
    return NextResponse.json(
      { error: error.message || 'Authentication failed' },
      { status: 401 }
    );
  }
}