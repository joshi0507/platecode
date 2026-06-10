import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  varchar,
  decimal,
  serial,
  unique,
  foreignKey,
  index,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// USERS
export const users = pgTable(
  'users',
  {
    id: serial('id').primaryKey(),
    phone: varchar('phone', { length: 20 }).unique(),
    email: varchar('email', { length: 255 }),
    name: varchar('name', { length: 255 }).notNull(),
    role: varchar('role', { length: 50 }).notNull().$type<'owner' | 'admin'>(),
    restaurantId: integer('restaurant_id'),
    status: varchar('status', { length: 50 }).notNull().$type<'active' | 'inactive'>().default('active'),
    hashedPassword: text('hashed_password'),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
  },
  (table) => ({
    phoneIdx: index('idx_users_phone').on(table.phone),
    emailIdx: index('idx_users_email').on(table.email),
    restaurantIdIdx: index('idx_users_restaurant_id').on(table.restaurantId),
  })
);

// RESTAURANTS
export const restaurants = pgTable(
  'restaurants',
  {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 255 }).notNull(),
    slug: varchar('slug', { length: 255 }).notNull().unique(),
    phone: varchar('phone', { length: 20 }).notNull(),
    email: varchar('email', { length: 255 }),
    logo: text('logo'),
    address: text('address'),
    description: text('description'),
    status: varchar('status', { length: 50 }).notNull().$type<'active' | 'suspended' | 'pending'>().default('active'),
    subscription: varchar('subscription', { length: 50 }).default('free'),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
  },
  (table) => ({
    slugIdx: index('idx_restaurants_slug').on(table.slug),
    statusIdx: index('idx_restaurants_status').on(table.status),
  })
);

// CATEGORIES
export const categories = pgTable(
  'categories',
  {
    id: serial('id').primaryKey(),
    restaurantId: integer('restaurant_id').notNull(),
    name: varchar('name', { length: 255 }).notNull(),
    description: text('description'),
    image: text('image'),
    sortOrder: integer('sort_order').default(0),
    isActive: boolean('is_active').default(true),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
  },
  (table) => ({
    restaurantIdIdx: index('idx_categories_restaurant_id').on(table.restaurantId),
    sortIdx: index('idx_categories_sort').on(table.restaurantId, table.sortOrder),
  })
);

// MENU ITEMS
export const menuItems = pgTable(
  'menu_items',
  {
    id: serial('id').primaryKey(),
    restaurantId: integer('restaurant_id').notNull(),
    categoryId: integer('category_id').notNull(),
    name: varchar('name', { length: 255 }).notNull(),
    description: text('description'),
    image: text('image'),
    price: decimal('price', { precision: 10, scale: 2 }).notNull(),
    veg: boolean('veg').default(true),
    available: boolean('available').default(true),
    sortOrder: integer('sort_order').default(0),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
  },
  (table) => ({
    restaurantCategoryIdx: index('idx_menu_items_restaurant_category').on(table.restaurantId, table.categoryId),
    availableIdx: index('idx_menu_items_available').on(table.restaurantId, table.available),
  })
);

// CUSTOMERS
export const customers = pgTable(
  'customers',
  {
    id: serial('id').primaryKey(),
    restaurantId: integer('restaurant_id').notNull(),
    name: varchar('name', { length: 255 }).notNull(),
    phone: varchar('phone', { length: 20 }).notNull(),
    email: varchar('email', { length: 255 }),
    visitCount: integer('visit_count').default(1),
    totalOrders: integer('total_orders').default(0),
    lastVisit: timestamp('last_visit'),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
  },
  (table) => ({
    restaurantPhoneUnique: unique('unique_restaurant_phone').on(table.restaurantId, table.phone),
    restaurantIdIdx: index('idx_customers_restaurant_id').on(table.restaurantId),
    phoneIdx: index('idx_customers_phone').on(table.phone),
  })
);

// TABLES
export const tables = pgTable(
  'tables',
  {
    id: serial('id').primaryKey(),
    restaurantId: integer('restaurant_id').notNull(),
    tableNumber: varchar('table_number', { length: 50 }).notNull(),
    qrUrl: text('qr_url'),
    qrCode: text('qr_code'),
    capacity: integer('capacity').default(4),
    status: varchar('status', { length: 50 }).notNull().$type<'active' | 'inactive'>().default('active'),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
  },
  (table) => ({
    restaurantTableUnique: unique('unique_restaurant_table').on(table.restaurantId, table.tableNumber),
    restaurantIdIdx: index('idx_tables_restaurant_id').on(table.restaurantId),
  })
);

// ORDERS
export const orders = pgTable(
  'orders',
  {
    id: serial('id').primaryKey(),
    restaurantId: integer('restaurant_id').notNull(),
    customerId: integer('customer_id').notNull(),
    orderNumber: varchar('order_number', { length: 50 }).notNull(),
    tableNumber: varchar('table_number', { length: 50 }),
    status: varchar('status', { length: 50 }).notNull().$type<'placed' | 'accepted' | 'preparing' | 'ready' | 'served' | 'cancelled'>().default('placed'),
    orderType: varchar('order_type', { length: 50 }).notNull().$type<'dine-in' | 'takeaway'>(),
    totalAmount: decimal('total_amount', { precision: 10, scale: 2 }).notNull(),
    notes: text('notes'),
    estimatedTime: integer('estimated_time').default(15),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
  },
  (table) => ({
    restaurantCreatedIdx: index('idx_orders_restaurant_created').on(table.restaurantId, table.createdAt),
    restaurantStatusIdx: index('idx_orders_restaurant_status').on(table.restaurantId, table.status),
    customerIdIdx: index('idx_orders_customer_id').on(table.customerId),
  })
);

// ORDER ITEMS
export const orderItems = pgTable(
  'order_items',
  {
    id: serial('id').primaryKey(),
    orderId: integer('order_id').notNull(),
    menuItemId: integer('menu_item_id').notNull(),
    menuItemName: varchar('menu_item_name', { length: 255 }).notNull(),
    quantity: integer('quantity').notNull(),
    price: decimal('price', { precision: 10, scale: 2 }).notNull(),
    createdAt: timestamp('created_at').defaultNow(),
  },
  (table) => ({
    orderIdIdx: index('idx_order_items_order_id').on(table.orderId),
  })
);

// RELATIONS
export const usersRelations = relations(users, ({ one }) => ({
  restaurant: one(restaurants, {
    fields: [users.restaurantId],
    references: [restaurants.id],
  }),
}));

export const categoriesRelations = relations(categories, ({ one, many }) => ({
  restaurant: one(restaurants, {
    fields: [categories.restaurantId],
    references: [restaurants.id],
  }),
  menuItems: many(menuItems),
}));

export const menuItemsRelations = relations(menuItems, ({ one, many }) => ({
  restaurant: one(restaurants, {
    fields: [menuItems.restaurantId],
    references: [restaurants.id],
  }),
  category: one(categories, {
    fields: [menuItems.categoryId],
    references: [categories.id],
  }),
  orderItems: many(orderItems),
}));

export const customersRelations = relations(customers, ({ one, many }) => ({
  restaurant: one(restaurants, {
    fields: [customers.restaurantId],
    references: [restaurants.id],
  }),
  orders: many(orders),
}));

export const tablesRelations = relations(tables, ({ one }) => ({
  restaurant: one(restaurants, {
    fields: [tables.restaurantId],
    references: [restaurants.id],
  }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  restaurant: one(restaurants, {
    fields: [orders.restaurantId],
    references: [restaurants.id],
  }),
  customer: one(customers, {
    fields: [orders.customerId],
    references: [customers.id],
  }),
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  menuItem: one(menuItems, {
    fields: [orderItems.menuItemId],
    references: [menuItems.id],
  }),
}));

// TYPE EXPORTS
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Restaurant = typeof restaurants.$inferSelect;
export type NewRestaurant = typeof restaurants.$inferInsert;
export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type MenuItem = typeof menuItems.$inferSelect;
export type NewMenuItem = typeof menuItems.$inferInsert;
export type Customer = typeof customers.$inferSelect;
export type NewCustomer = typeof customers.$inferInsert;
export type Table = typeof tables.$inferSelect;
export type NewTable = typeof tables.$inferInsert;
export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;
export type OrderItem = typeof orderItems.$inferSelect;
export type NewOrderItem = typeof orderItems.$inferInsert;