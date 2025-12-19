const Service = require("../models/serviceModel");
const Schedule = require("../models/scheduleModel");
const Worker = require("../models/workerModel");
const path = require("path");
const fs = require("fs");

exports.testService = (req, res) => {
  res.send("Service route working");
};

exports.getAllServices = async (req, res) => {
  try {
    const services = await Service.find();
    // Map services to include comingSoon flag
    const servicesWithStatus = await Promise.all(
      services.map(async (service) => {
        const workers = await Worker.find({ specialty: service.name });
        return {
          ...service._doc,
          comingSoon: workers.length === 0, // True if no workers are assigned
        };
      })
    );
    res.status(200).json({ services: servicesWithStatus });
  } catch (error) {
    res.status(500).json({ error: "Error retrieving services" });
  }
};

exports.addService = async (req, res) => {
  try {
    const { name, description, price } = req.body;
    const imagePath = req.file ? `/Uploads/${req.file.filename}` : "";

    const newService = new Service({
      name,
      description,
      price,
      image: imagePath,
    });

    await newService.save();
    res.status(201).json({ message: "Service added successfully", service: newService });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern && error.keyPattern.name) {
      return res.status(400).json({ error: "Service name already exists" });
    }
    res.status(500).json({ error: "Error adding service", details: error.message });
  }
};

exports.getServiceById = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ message: "Service not found" });
    }
    // Check for workers to add comingSoon flag
    const workers = await Worker.find({ specialty: service.name });
    res.json({ ...service._doc, comingSoon: workers.length === 0 });
  } catch (error) {
    res.status(500).json({ error: "Error fetching service" });
  }
};

exports.updateService = async (req, res) => {
  try {
    const { name, description, price } = req.body;
    let imagePath = req.file ? `/Uploads/${req.file.filename}` : req.body.imageUrl;

    const updatedService = await Service.findByIdAndUpdate(
      req.params.id,
      { name, description, price, image: imagePath },
      { new: true }
    );

    res.json({ message: "Service updated successfully", updatedService });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern && error.keyPattern.name) {
      return res.status(400).json({ error: "Service name already exists" });
    }
    res.status(500).json({ error: "Error updating service" });
  }
};

exports.deleteService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ message: "Service not found" });
    }

    const schedules = await Schedule.find({ serviceType: req.params.id });
    if (schedules.length > 0) {
      return res.status(400).json({
        error: "Cannot delete service because there are schedules booked for it.",
      });
    }

    const workers = await Worker.find({ specialty: service.name });
    if (workers.length > 0) {
      return res.status(400).json({
        error: "Cannot delete service because there are workers assigned to it as their specialty.",
      });
    }

    const imagePath = path.join(__dirname, `../${service.image}`);
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }

    await Service.findByIdAndDelete(req.params.id);
    res.json({ message: "Service deleted successfully" });
  } catch (error) {
    console.error("Error deleting service:", error);
    res.status(500).json({ error: "Error deleting service", details: error.message });
  }
};