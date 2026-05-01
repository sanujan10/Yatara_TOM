const express = require('express');
const { getPackages, getPackageById, createPackage, updatePackage, deletePackage } = require('../controllers/packageController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router
	.route('/')
	.get(getPackages)
	.post(protect, authorize('admin', 'staff'), createPackage);

router
	.route('/:id')
	.get(getPackageById)
	.put(protect, authorize('admin', 'staff'), updatePackage)
	.delete(protect, authorize('admin', 'staff'), deletePackage);

module.exports = router;
