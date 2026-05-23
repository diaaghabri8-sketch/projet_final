// routes/sessions.js
const express = require('express');
const router  = express.Router();
const auth    = require('../middleware/auth');
const {
  getSessions,
  getSessionById,
  createSession,
  deleteSession,
} = require('../controllers/sceanceController');

router.use(auth);

router.get('/',       getSessions);
router.get('/:id',    getSessionById);
router.post('/',      createSession);
router.delete('/:id', deleteSession);

module.exports = router;
