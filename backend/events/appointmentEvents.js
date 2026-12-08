const EventEmitter = require('events');

/**
 * Custom EventEmitter for MediSlot appointment lifecycle events.
 */
class AppointmentEvents extends EventEmitter {}

// Export a single shared instance across the backend process
module.exports = new AppointmentEvents();
