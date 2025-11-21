-- Migration: Rename password column to password_hash
-- This fixes the mismatch between schema and code

ALTER TABLE users RENAME COLUMN password TO password_hash;
