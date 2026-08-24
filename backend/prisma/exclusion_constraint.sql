-- Double-booking prevention exclusion constraint
-- Requires btree_gist extension (created in init-db.sql)
CREATE EXTENSION IF NOT EXISTS "btree_gist";

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'no_overlapping_active_appointments_per_staff'
  ) THEN
    ALTER TABLE "appointments"
    ADD CONSTRAINT "no_overlapping_active_appointments_per_staff"
    EXCLUDE USING gist (
      "staff_id" WITH =,
      tstzrange("start_at", "end_at") WITH &&
    )
    WHERE ("status" NOT IN ('CANCELLED'));
  END IF;
END $$;
