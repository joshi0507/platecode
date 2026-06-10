CREATE TABLE IF NOT EXISTS "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"phone" varchar(20) NOT NULL UNIQUE,
	"email" varchar(255),
	"name" varchar(255) NOT NULL,
	"role" varchar(50) NOT NULL,
	"restaurant_id" integer,
	"status" varchar(50) NOT NULL DEFAULT 'active',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "restaurants" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"slug" varchar(255) NOT NULL UNIQUE,
	"phone" varchar(20) NOT NULL,
	"email" varchar(255),
	"logo" text,
	"address" text,
	"description" text,
	"status" varchar(50) NOT NULL DEFAULT 'active',
	"subscription" varchar(50) DEFAULT 'free',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "categories" (
	"id" serial PRIMARY KEY NOT NULL,
	"restaurant_id" integer NOT NULL,
	"name" varchar(255) NOT NULL,
	"description" text,
	"image" text,
	"sort_order" integer DEFAULT 0,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "menu_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"restaurant_id" integer NOT NULL,
	"category_id" integer NOT NULL,
	"name" varchar(255) NOT NULL,
	"description" text,
	"image" text,
	"price" numeric(10, 2) NOT NULL,
	"veg" boolean DEFAULT true,
	"available" boolean DEFAULT true,
	"sort_order" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "customers" (
	"id" serial PRIMARY KEY NOT NULL,
	"restaurant_id" integer NOT NULL,
	"name" varchar(255) NOT NULL,
	"phone" varchar(20) NOT NULL,
	"email" varchar(255),
	"visit_count" integer DEFAULT 1,
	"total_orders" integer DEFAULT 0,
	"last_visit" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "unique_restaurant_phone" UNIQUE("restaurant_id","phone")
);

CREATE TABLE IF NOT EXISTS "tables" (
	"id" serial PRIMARY KEY NOT NULL,
	"restaurant_id" integer NOT NULL,
	"table_number" varchar(50) NOT NULL,
	"qr_url" text,
	"qr_code" text,
	"capacity" integer DEFAULT 4,
	"status" varchar(50) NOT NULL DEFAULT 'active',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "unique_restaurant_table" UNIQUE("restaurant_id","table_number")
);

CREATE TABLE IF NOT EXISTS "orders" (
	"id" serial PRIMARY KEY NOT NULL,
	"restaurant_id" integer NOT NULL,
	"customer_id" integer NOT NULL,
	"order_number" varchar(50) NOT NULL,
	"table_number" varchar(50),
	"status" varchar(50) NOT NULL DEFAULT 'placed',
	"order_type" varchar(50) NOT NULL,
	"total_amount" numeric(10, 2) NOT NULL,
	"notes" text,
	"estimated_time" integer DEFAULT 15,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "order_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"order_id" integer NOT NULL,
	"menu_item_id" integer NOT NULL,
	"menu_item_name" varchar(255) NOT NULL,
	"quantity" integer NOT NULL,
	"price" numeric(10, 2) NOT NULL,
	"created_at" timestamp DEFAULT now()
);

CREATE INDEX "idx_users_phone" ON "users" ("phone");
CREATE INDEX "idx_users_restaurant_id" ON "users" ("restaurant_id");
CREATE INDEX "idx_restaurants_slug" ON "restaurants" ("slug");
CREATE INDEX "idx_restaurants_status" ON "restaurants" ("status");
CREATE INDEX "idx_categories_restaurant_id" ON "categories" ("restaurant_id");
CREATE INDEX "idx_categories_sort" ON "categories" ("restaurant_id","sort_order");
CREATE INDEX "idx_menu_items_restaurant_category" ON "menu_items" ("restaurant_id","category_id");
CREATE INDEX "idx_menu_items_available" ON "menu_items" ("restaurant_id","available");
CREATE INDEX "idx_customers_restaurant_id" ON "customers" ("restaurant_id");
CREATE INDEX "idx_customers_phone" ON "customers" ("phone");
CREATE INDEX "idx_tables_restaurant_id" ON "tables" ("restaurant_id");
CREATE INDEX "idx_orders_restaurant_created" ON "orders" ("restaurant_id","created_at");
CREATE INDEX "idx_orders_restaurant_status" ON "orders" ("restaurant_id","status");
CREATE INDEX "idx_orders_customer_id" ON "orders" ("customer_id");
CREATE INDEX "idx_order_items_order_id" ON "order_items" ("order_id");

ALTER TABLE "users" ADD CONSTRAINT "fk_users_restaurant" FOREIGN KEY ("restaurant_id") REFERENCES "restaurants"("id");
ALTER TABLE "categories" ADD CONSTRAINT "fk_categories_restaurant" FOREIGN KEY ("restaurant_id") REFERENCES "restaurants"("id");
ALTER TABLE "menu_items" ADD CONSTRAINT "fk_menu_items_restaurant" FOREIGN KEY ("restaurant_id") REFERENCES "restaurants"("id");
ALTER TABLE "menu_items" ADD CONSTRAINT "fk_menu_items_category" FOREIGN KEY ("category_id") REFERENCES "categories"("id");
ALTER TABLE "customers" ADD CONSTRAINT "fk_customers_restaurant" FOREIGN KEY ("restaurant_id") REFERENCES "restaurants"("id");
ALTER TABLE "tables" ADD CONSTRAINT "fk_tables_restaurant" FOREIGN KEY ("restaurant_id") REFERENCES "restaurants"("id");
ALTER TABLE "orders" ADD CONSTRAINT "fk_orders_restaurant" FOREIGN KEY ("restaurant_id") REFERENCES "restaurants"("id");
ALTER TABLE "orders" ADD CONSTRAINT "fk_orders_customer" FOREIGN KEY ("customer_id") REFERENCES "customers"("id");
ALTER TABLE "order_items" ADD CONSTRAINT "fk_order_items_order" FOREIGN KEY ("order_id") REFERENCES "orders"("id");
ALTER TABLE "order_items" ADD CONSTRAINT "fk_order_items_menu_item" FOREIGN KEY ("menu_item_id") REFERENCES "menu_items"("id");