const Package = require('../models/Package');

const serializePackage = (pkg) => ({
  _id: pkg._id,
  name: pkg.name,
  description: pkg.description,
  destination: pkg.destination,
  duration: pkg.duration,
  price: pkg.price,
  maxPeople: pkg.maxPeople,
  images: pkg.images || [],
  createdAt: pkg.createdAt,
  updatedAt: pkg.updatedAt,
});

// @desc    Get all packages
// @route   GET /api/packages
// @access  Private
const getPackages = async (req, res) => {
  const packages = await Package.find({}).sort({ createdAt: -1 });
  res.json(packages.map(serializePackage));
};

// @desc    Get a package by ID
// @route   GET /api/packages/:id
// @access  Private
const getPackageById = async (req, res) => {
  const packageDocument = await Package.findById(req.params.id);

  if (!packageDocument) {
    return res.status(404).json({ message: 'Package not found' });
  }

  res.json(serializePackage(packageDocument));
};

// @desc    Create a package
// @route   POST /api/packages
// @access  Private/Admin/Staff
const createPackage = async (req, res) => {
  const { name, description, destination, duration, price, maxPeople, images } = req.body;

  if (!name || price === undefined || price === null) {
    return res.status(400).json({ message: 'Name and price are required' });
  }

  const packageDocument = await Package.create({
    name,
    description,
    destination,
    duration,
    price,
    maxPeople,
    images: Array.isArray(images) ? images.filter(Boolean) : [],
  });

  res.status(201).json(serializePackage(packageDocument));
};

// @desc    Update a package
// @route   PUT /api/packages/:id
// @access  Private/Admin/Staff
const updatePackage = async (req, res) => {
  const packageDocument = await Package.findById(req.params.id);

  if (!packageDocument) {
    return res.status(404).json({ message: 'Package not found' });
  }

  const { name, description, destination, duration, price, maxPeople, images } = req.body;

  packageDocument.name = name ?? packageDocument.name;
  packageDocument.description = description ?? packageDocument.description;
  packageDocument.destination = destination ?? packageDocument.destination;
  packageDocument.duration = duration ?? packageDocument.duration;
  packageDocument.price = price ?? packageDocument.price;
  packageDocument.maxPeople = maxPeople ?? packageDocument.maxPeople;
  if (Array.isArray(images)) {
    packageDocument.images = images.filter(Boolean);
  }

  const updatedPackage = await packageDocument.save();
  res.json(serializePackage(updatedPackage));
};

// @desc    Delete a package
// @route   DELETE /api/packages/:id
// @access  Private/Admin/Staff
const deletePackage = async (req, res) => {
  const packageDocument = await Package.findById(req.params.id);

  if (!packageDocument) {
    return res.status(404).json({ message: 'Package not found' });
  }

  await packageDocument.deleteOne();
  res.json({ message: 'Package removed' });
};

module.exports = { getPackages, getPackageById, createPackage, updatePackage, deletePackage };
