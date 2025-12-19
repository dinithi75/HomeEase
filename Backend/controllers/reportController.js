const mongoose = require("mongoose");
const Schedule = require("../models/scheduleModel");
const Worker = require("../models/workerModel");
const Payment = require("../models/paymentModel");
const Service = require("../models/serviceModel");
const Customer = require("../models/customerModel");

exports.getWorkerSchedulingReport = async (req, res) => {
  try {
    const { startDate, endDate, workerId } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: "Start date and end date are required." });
    }

    const match = {
      PrefferedDate: { $gte: startDate, $lte: endDate },
    };
    if (workerId) {
      match.worker = new mongoose.Types.ObjectId(workerId);
    }

    const schedules = await Schedule.aggregate([
      { $match: match },
      {
        $lookup: {
          from: "workers",
          localField: "worker",
          foreignField: "_id",
          as: "worker",
        },
      },
      { $unwind: "$worker" },
      {
        $lookup: {
          from: "services",
          localField: "serviceType",
          foreignField: "_id",
          as: "serviceType",
        },
      },
      { $unwind: "$serviceType" },
      {
        $group: {
          _id: "$worker._id",
          workerName: { $first: { $concat: ["$worker.fname", " ", "$worker.lname"] } },
          workerId: { $first: "$worker._id" },
          specialty: { $first: "$worker.specialty" },
          schedules: {
            $push: {
              date: "$PrefferedDate",
              time: "$PrefferedTime",
              serviceType: "$serviceType.name",
              customerName: { $concat: ["$customerFName", " ", "$customerLName"] },
              status: "$status",
              duration: "$duration",
            },
          },
          totalSchedules: { $sum: 1 },
          totalHours: { $sum: "$duration" },
        },
      },
      {
        $project: {
          workerName: 1,
          workerId: 1,
          specialty: 1,
          schedules: 1,
          totalSchedules: 1,
          totalHours: 1,
        },
      },
    ]);

    res.status(200).json(schedules);
  } catch (error) {
    console.error("Error fetching worker scheduling report:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.getDailyAppointmentReport = async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ error: "Date is required." });
    }

    const schedules = await Schedule.find({ PrefferedDate: date })
      .populate("serviceType", "name")
      .populate("worker", "fname lname");

    const summary = {
      totalAppointments: schedules.length,
      completed: schedules.filter((s) => s.status === "Completed").length,
      pending: schedules.filter((s) => s.status !== "Completed").length,
    };

    const formattedSchedules = schedules.map((s) => ({
      scheduleId: s._id,
      date: s.PrefferedDate,
      time: s.PrefferedTime,
      serviceType: s.serviceType?.name || "Unknown",
      workerName: s.worker ? `${s.worker.fname} ${s.worker.lname}` : "Unassigned",
      customerName: `${s.customerFName} ${s.customerLName}`,
      status: s.status,
      duration: s.duration,
    }));

    res.status(200).json({ schedules: formattedSchedules, summary });
  } catch (error) {
    console.error("Error fetching daily appointment report:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.getWorkerPerformanceReport = async (req, res) => {
  try {
    const { startDate, endDate, workerId } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: "Start date and end date are required." });
    }

    const match = {
      PrefferedDate: { $gte: startDate, $lte: endDate },
    };
    if (workerId) {
      match.worker = new mongoose.Types.ObjectId(workerId);
    }

    const performance = await Schedule.aggregate([
      { $match: match },
      {
        $lookup: {
          from: "workers",
          localField: "worker",
          foreignField: "_id",
          as: "worker",
        },
      },
      { $unwind: "$worker" },
      {
        $group: {
          _id: "$worker._id",
          workerName: { $first: { $concat: ["$worker.fname", " ", "$worker.lname"] } },
          workerId: { $first: "$worker._id" },
          specialty: { $first: "$worker.specialty" },
          totalSchedules: { $sum: 1 },
          completedSchedules: {
            $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] },
          },
          totalHours: { $sum: "$duration" },
        },
      },
      {
        $project: {
          workerName: 1,
          workerId: 1,
          specialty: 1,
          totalSchedules: 1,
          completedSchedules: 1,
          completionRate: {
            $multiply: [
              { $divide: ["$completedSchedules", "$totalSchedules"] },
              100,
            ],
          },
          averageDuration: {
            $cond: [
              { $eq: ["$completedSchedules", 0] },
              0,
              { $divide: ["$totalHours", "$completedSchedules"] },
            ],
          },
          totalHours: 1,
        },
      },
    ]);

    res.status(200).json(performance);
  } catch (error) {
    console.error("Error fetching worker performance report:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.getRevenueReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: "Start date and end date are required." });
    }

    const payments = await Payment.find({
      paymentDate: { $gte: startDate, $lte: endDate },
    })
      .populate({
        path: "booking",
        select: "PrefferedDate PrefferedTime serviceType",
        populate: {
          path: "serviceType",
          select: "name",
        },
      })
      .populate("customer", "customerFName customerLName");

    const summary = {
      totalPayments: payments.length,
      totalRevenue: payments.reduce((sum, payment) => sum + (payment.amount || 0), 0),
    };

    const formattedPayments = payments.map((payment) => ({
      paymentId: payment._id,
      date: payment.paymentDate,
      amount: payment.amount,
      paymentType: payment.paymentType,
      customerName: payment.customer
        ? `${payment.customer.customerFName} ${payment.customer.customerLName}`
        : "Unknown",
      serviceType: payment.booking?.serviceType?.name || "Unknown",
    }));

    const dailyRevenueByService = payments.reduce((acc, payment) => {
      const date = new Date(payment.paymentDate).toISOString().split("T")[0];
      const serviceType = payment.booking?.serviceType?.name || "Unknown";

      if (!acc[date]) {
        acc[date] = {};
      }
      acc[date][serviceType] = (acc[date][serviceType] || 0) + (payment.amount || 0);
      return acc;
    }, {});

    const paymentTypeCounts = payments.reduce((acc, payment) => {
      acc[payment.paymentType] = (acc[payment.paymentType] || 0) + 1;
      return acc;
    }, {});

    const serviceTypes = await Service.find({}, "name");
    const uniqueServiceTypes = serviceTypes.map((service) => service.name);

    res.status(200).json({
      payments: formattedPayments,
      summary,
      dailyRevenueByService,
      paymentTypeCounts,
      serviceTypes: uniqueServiceTypes,
    });
  } catch (error) {
    console.error("Error fetching revenue report:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.getWorkerAvailabilityReport = async (req, res) => {
  try {
    const { startDate, endDate, specialty } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: "Start date and end date are required." });
    }

    const workerMatch = {};
    if (specialty) {
      workerMatch.specialty = specialty;
    }

    const workers = await Worker.find(workerMatch).select("fname lname specialty status _id");

    const availabilityData = await Promise.all(
      workers.map(async (worker) => {
        const schedules = await Schedule.find({
          worker: worker._id,
          PrefferedDate: { $gte: startDate, $lte: endDate },
          status: { $ne: "Completed" },
        });

        const totalScheduledHours = schedules.reduce((sum, schedule) => sum + (schedule.duration || 0), 0);

        return {
          workerId: worker._id,
          workerName: `${worker.fname} ${worker.lname}`,
          specialty: worker.specialty,
          isAvailable: worker.status === "Available" && schedules.length === 0,
          totalScheduledHours,
        };
      })
    );

    res.status(200).json(availabilityData);
  } catch (error) {
    console.error("Error fetching worker availability report:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.getCustomerTrendReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: "Start date and end date are required." });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    const prevStart = new Date(start);
    prevStart.setDate(start.getDate() - diffDays);
    const prevEnd = new Date(start);
    prevEnd.setDate(start.getDate() - 1);

    // New Customers
    const newCustomers = await Customer.countDocuments({
      createdAt: { $gte: startDate, $lte: endDate },
    });
    const prevNewCustomers = await Customer.countDocuments({
      createdAt: { $gte: prevStart.toISOString().split("T")[0], $lte: prevEnd.toISOString().split("T")[0] },
    });

    // Top 5 Customers
    const topCustomers = await Schedule.aggregate([
      {
        $match: {
          PrefferedDate: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: "$customer",
          customerName: { $first: { $concat: ["$customerFName", " ", "$customerLName"] } },
          totalSchedules: { $sum: 1 },
        },
      },
      {
        $project: {
          customerName: 1,
          totalSchedules: 1,
        },
      },
      { $sort: { totalSchedules: -1 } },
      { $limit: 5 },
    ]);

    // Service Type Popularity
    const servicePopularity = await Schedule.aggregate([
      {
        $match: {
          PrefferedDate: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $lookup: {
          from: "services",
          localField: "serviceType",
          foreignField: "_id",
          as: "service",
        },
      },
      { $unwind: "$service" },
      {
        $group: {
          _id: "$service.name",
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          serviceType: "$_id",
          count: 1,
          _id: 0,
        },
      },
      { $sort: { count: -1 } },
    ]);

    res.status(200).json({
      newCustomerSummary: {
        currentPeriod: newCustomers,
        previousPeriod: prevNewCustomers,
      },
      topCustomers,
      servicePopularity,
    });
  } catch (error) {
    console.error("Error fetching customer trend report:", error);
    res.status(500).json({ error: error.message });
  }
};