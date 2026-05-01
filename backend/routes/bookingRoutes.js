const express = require('express');
const {
  createBooking,
  getBookings,
  getMyBookings,
  getBookingById,
  updateBooking,
  deleteBooking,
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// All booking routes are protected
router.use(protect);

// IMPORTANT: Specific routes must come BEFORE parameter routes!
// Otherwise /:id will match before /my-bookings, causing "my-bookings" to be treated as an ID

// Get customer's own bookings (must come BEFORE /:id)
router.get(['/my-bookings', '/mybookings'], getMyBookings);

// Customer routes - create booking
router.post('/', createBooking);

// Admin/Staff only - get all bookings
router.get('/', authorize('admin', 'staff'), getBookings);

// Status update route (MUST come BEFORE /:id parameter route)
router.put('/:id/status', authorize('admin', 'staff'), updateBooking);

// Single booking operations (MUST come AFTER more specific routes)
router.route('/:id')
  .get(getBookingById) // owner or admin/staff can view
  .put(updateBooking) // admin/staff full update, owner restricted self-service update
  .delete(authorize('admin', 'staff'), deleteBooking); // admin/staff can cancel bookings

module.exports = router;