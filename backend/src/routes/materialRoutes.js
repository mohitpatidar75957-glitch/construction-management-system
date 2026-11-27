const express = require('express');
const router = express.Router();
const materialController = require('../controllers/materialController');

router.get('/', materialController.getAllMaterials);
router.post('/', materialController.createMaterial);
router.post('/:id/consume', materialController.consumeMaterial);
router.put('/:id', materialController.updateMaterialStock);
router.delete('/:id', materialController.deleteMaterial);

module.exports = router;

