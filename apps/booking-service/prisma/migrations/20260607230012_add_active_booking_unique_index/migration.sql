CREATE UNIQUE INDEX unique_active_booking
ON "Booking" ("eventId", "seatId")
WHERE status IN ('RESERVED', 'CONFIRMED');