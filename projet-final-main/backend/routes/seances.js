const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/seancesController');
const auth = require('../middleware/auth');

router.use(auth);
router.get('/',                        ctrl.getAll);
router.get('/patient/:patientId',      ctrl.getByPatient);
router.get('/:id',                     ctrl.getOne);
router.post('/',                       ctrl.create);
router.delete('/:id',                  ctrl.remove);

module.exports = router;
