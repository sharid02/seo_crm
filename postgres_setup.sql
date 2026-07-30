CREATE DATABASE user_management;
CREATE USER admin WITH PASSWORD 'password123';
ALTER ROLE admin SET client_encoding TO 'utf8';
ALTER ROLE admin SET default_transaction_isolation TO 'read committed';
ALTER ROLE admin SET timezone TO 'UTC';
GRANT ALL PRIVILEGES ON DATABASE user_management TO admin;
\q
