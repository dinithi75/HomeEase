const mongoose = require("mongoose");

const ReportSchema = new mongoose.Schema({
    reportType: { type: String}
});

module.exports = mongoose.model("Report", ReportSchema);
