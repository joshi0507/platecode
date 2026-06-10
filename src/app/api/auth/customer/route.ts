import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { customers, restaurants } from '@/lib/schema';
import { eq, and } from 'drizzle-orm';
import { auth as firebaseAuth } from '@/lib/firebase-admin';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'palatecode-secret-key-2024';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { idToken, restaurantSlug, name, email } = body;

    if (!idToken || !restaurantSlug) {
      return NextResponse.json(
        { error: 'ID token and restaurant slug required' },
        { status: 400 }
      );
    }

    const decodedToken = await firebaseAuth.verifyIdToken(idToken);
    const phone = decodedToken.phone_number;

    const restaurant = await db.query.restaurants.findFirst({
      where: eq(restaurants.slug, restaurantSlug),
    });

    if (!restaurant) {
      return NextResponse.json(
        { error: 'Restaurant not found' },
        { status: 404 }
      );
    }

    if (restaurant.status !== 'active') {
      return NextResponse.json(
        { error: 'Restaurant is not active' },
        { status: 403 }
      );
    }

    let customer = await db.query.customers.findFirst({
      where: and(
        eq(customers.restaurantId, restaurant.id),
        eq(customers.phone, phone!)
      ),
    });

    if (!customer) {
      if (!name) {
        return NextResponse.json(
          {
            needsProfile: true,
            phone,
            message: 'Please provide your name to continue',
          },
          { status: 200 }
        );
      }

      const [newCustomer] = await db
        .insert(customers)
        .values({
          restaurantId: restaurant.id,
          name,
          phone: phone!,
          email: email || undefined,
          visitCount: 1,
          totalOrders: 0,
        })
        .returning();

      customer = newCustomer;
    } else if (name && name !== customer.name) {
      await db
        .update(customers)
        .set({ name })
        .where(eq(customers.id, customer.id));
      customer.name = name;
    }

    const token = jwt.sign(
      {
        customerId: customer.id.toString(),
        phone: customer.phone,
        restaurantId: restaurant.id.toString(),
      },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    return NextResponse.json({
      token,
      customer: {
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        visitCount: customer.visitCount,
      },
      restaurant: {
        id: restaurant.id,
        name: restaurant.name,
        slug: restaurant.slug,
        logo: restaurant.logo,
      },
    });
  } catch (error: any) {
    console.error('Customer auth error:', error);
    return NextResponse.json(
      { error: error.message || 'Authentication failed' },
      { status: 401 }
    );
  }
}