// routes/appointments.js
const express = require('express');
const router  = express.Router();
const auth    = require('../middleware/auth');
const {
  getAppointments,
  getAppointmentById,
  createAppointment,
  updateStatus,
  deleteAppointment,
} = require('../controllers/rendezVousController');

router.use(auth);

router.get('/',              getAppointments);
router.get('/:id',           getAppointmentById);
router.post('/',             createAppointment);
router.patch('/:id/status',  updateStatus);
router.delete('/:id',        deleteAppointment);

module.exports = router;
