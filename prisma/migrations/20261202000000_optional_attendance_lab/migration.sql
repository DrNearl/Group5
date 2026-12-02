-- Attendance is validated by GPS geofence, so new attendance schedules do not require a lab.
-- Existing schedule rows keep their current labId values.
ALTER TABLE "DutySchedule" ALTER COLUMN "labId" DROP NOT NULL;
