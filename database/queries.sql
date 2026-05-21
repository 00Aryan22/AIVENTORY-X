-- AIVENTORY: Sample SQL Queries (PostgreSQL / Supabase)

-- Insert product
INSERT INTO products (name, category, price, stock)
VALUES ('Laptop', 'Electronics', 50000, 10);

-- View all products
SELECT * FROM products;

-- Update stock (decrease by 1)
UPDATE products SET stock = stock - 1 WHERE product_id = 1;

-- Delete product
DELETE FROM products WHERE product_id = 1;

-- Low stock alert
SELECT * FROM products WHERE stock < 5;

-- Total sales
SELECT SUM(total) AS total_sales FROM orders;

-- Order history with items
SELECT o.order_id, o.total, o.order_date, p.name, oi.quantity, oi.subtotal
FROM orders o
JOIN order_items oi ON o.order_id = oi.order_id
JOIN products p ON oi.product_id = p.product_id
ORDER BY o.order_date DESC;
