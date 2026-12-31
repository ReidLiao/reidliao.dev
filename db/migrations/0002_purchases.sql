CREATE TABLE "orders" (
  "id" text PRIMARY KEY,
  "user_id" text NOT NULL,
  "email" text NOT NULL,
  "product_id" text NOT NULL,
  "name" text NOT NULL,
  "kind" text NOT NULL,
  "path" text NOT NULL,
  "amount" integer NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "paid_at" timestamptz,
  "unlocked_at" timestamptz,
  "refund_requested_at" timestamptz,
  "refunded_at" timestamptz,
  "emailed_at" timestamptz
);
--> statement-breakpoint
CREATE INDEX "orders_buyer_idx" ON "orders" ("user_id", "product_id");
--> statement-breakpoint
CREATE TABLE "payments" (
  "id" text PRIMARY KEY,
  "order_id" text NOT NULL REFERENCES "orders"("id"),
  "part" integer NOT NULL,
  "amount" integer NOT NULL,
  "trade_no" text UNIQUE,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "expires_at" timestamptz NOT NULL,
  "paid_at" timestamptz,
  "closed_at" timestamptz
);
--> statement-breakpoint
CREATE INDEX "payments_order_idx" ON "payments" ("order_id");
--> statement-breakpoint
CREATE TABLE "order_events" (
  "id" serial PRIMARY KEY,
  "order_id" text NOT NULL REFERENCES "orders"("id"),
  "actor" text NOT NULL,
  "action" text NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL
);
