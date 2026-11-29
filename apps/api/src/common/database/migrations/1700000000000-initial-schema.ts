import type { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1700000000000 implements MigrationInterface {
  name = "InitialSchema1700000000000";

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE categories (
        id varchar(40) PRIMARY KEY,
        name varchar(120) NOT NULL,
        description text NOT NULL,
        image text NOT NULL,
        sort_order integer NOT NULL DEFAULT 0
      )`);
    await queryRunner.query(`
      CREATE TABLE occasions (
        id varchar(40) PRIMARY KEY,
        name varchar(120) NOT NULL,
        sort_order integer NOT NULL DEFAULT 0
      )`);
    await queryRunner.query(`
      CREATE TABLE products (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        slug varchar(120) NOT NULL,
        name varchar(120) NOT NULL,
        category_id varchar(40) NOT NULL REFERENCES categories (id),
        description text NOT NULL,
        detail text NOT NULL,
        includes text[] NOT NULL DEFAULT '{}',
        notes text[] NOT NULL DEFAULT '{}',
        price numeric(10, 2) NOT NULL CHECK (price > 0),
        compare_price numeric(10, 2) CHECK (compare_price IS NULL OR compare_price > price),
        unit varchar(60) NOT NULL,
        images text[] NOT NULL DEFAULT '{}',
        occasions text[] NOT NULL DEFAULT '{}',
        favorite boolean NOT NULL DEFAULT false,
        is_active boolean NOT NULL DEFAULT true,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT uq_products_slug UNIQUE (slug)
      )`);
    await queryRunner.query(
      "CREATE INDEX idx_products_category ON products (category_id)",
    );
    await queryRunner.query(
      "CREATE TYPE order_status AS ENUM ('pending', 'confirmed', 'delivered', 'cancelled')",
    );
    await queryRunner.query(`
      CREATE TABLE order_requests (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        customer_name varchar(100) NOT NULL,
        phone varchar(20) NOT NULL,
        product_id uuid NOT NULL REFERENCES products (id),
        product_name varchar(120) NOT NULL,
        quantity integer NOT NULL CHECK (quantity > 0),
        desired_date date NOT NULL,
        notes text,
        status order_status NOT NULL DEFAULT 'pending',
        created_at timestamptz NOT NULL DEFAULT now()
      )`);
    await queryRunner.query(
      "CREATE INDEX idx_order_requests_created ON order_requests (created_at DESC)",
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query("DROP TABLE order_requests");
    await queryRunner.query("DROP TYPE order_status");
    await queryRunner.query("DROP TABLE products");
    await queryRunner.query("DROP TABLE occasions");
    await queryRunner.query("DROP TABLE categories");
  }
}
