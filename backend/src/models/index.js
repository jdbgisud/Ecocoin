const { Sequelize, DataTypes } = require("sequelize");

const sequelize = require("../config/db");

const db = {};

db.User = require("./user")(sequelize, Sequelize.DataTypes);
db.Report = require("./report")(sequelize, Sequelize.DataTypes);

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
