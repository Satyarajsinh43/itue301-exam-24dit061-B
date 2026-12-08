const mongoose = require('mongoose');
const { ALLOWED_TIME_SLOTS, ALLOWED_VISIT_TYPES } = require('../config/constants');
const { parseUtcMidnightDate, getTodayUtcMidnight } = require('../utils/dateUtils');

/**
 * Validate appointment booking payload before executing any database query.
 */
function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid or missing doctorId.',
    });
  }

  const parsedDate = parseUtcMidnightDate(date);
  if (!parsedDate) {
    return res.status(400).json({
      success: false,
      message: 'Invalid or missing appointment date.',
    });
  }

  if (parsedDate < getTodayUtcMidnight()) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date cannot be in the past.',
    });
  }

  if (!timeSlot || !ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `Invalid timeSlot. Allowed slots: ${ALLOWED_TIME_SLOTS.join(', ')}.`,
    });
  }

  if (visitType !== undefined && !ALLOWED_VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: `Invalid visitType. Allowed types: ${ALLOWED_VISIT_TYPES.join(', ')}.`,
    });
  }

  req.normalizedDate = parsedDate;
  return next();
}

module.exports = validateAppointment;
