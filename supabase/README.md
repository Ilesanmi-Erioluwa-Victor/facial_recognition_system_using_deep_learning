# Supabase Setup

## Database

1. Open your Supabase project dashboard.
2. Go to **SQL Editor**.
3. Copy the contents of `schema.sql`.
4. Run the SQL script.

The script creates:

- `users`
- `face_embeddings`
- `verification_logs`

Row Level Security is enabled on every table. The backend uses the service role key, so it receives full access through service-role policies. Public and anonymous direct table access is intentionally disabled.

## Storage

Create a private bucket named `face-images`:

1. Go to **Storage**.
2. Select **New bucket**.
3. Enter `face-images`.
4. Keep the bucket private.
5. Save the bucket.

The backend uploads registered face photos to this bucket and generates signed URLs when a profile image is requested.
