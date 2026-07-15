const mongoose = require("mongoose");

const connectDB = async () => {
  console.log("mongodb+srv://rohitpokalwar95_db_user:LEWQqdTnRRM7iuhe@cluster0.utqfcwk.mongodb.net/?appName=Cluster0");
  await mongoose.connect("mongodb+srv://rohitpokalwar95_db_user:LEWQqdTnRRM7iuhe@cluster0.utqfcwk.mongodb.net/?appName=Cluster0");
};

module.exports = connectDB;
