const express = require("express");
const path = require("path");
const app = express();
const connectToDb = require("./config/db");
const routes = require("./routes");
const { globalErrorHandler } = require("./utils/global_error_handler");
connectToDb();


app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));


app.use(routes);

app.use(globalErrorHandler);
module.exports = app






