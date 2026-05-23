const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/rendezVousController');
const auth = require('../middleware/auth');

router.use(auth);
router.get('/',               ctrl.getAll);
router.get('/:id',            ctrl.getOne);
router.post('/',              ctrl.create);
router.put('/:id',            ctrl.update);
router.delete('/:id',         ctrl.remove);
router.patch('/:id/statut',   ctrl.updateStatut);

module.exports = router;
