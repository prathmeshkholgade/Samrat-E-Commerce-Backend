'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      User.hasOne(models.Store, {
        foreignKey: "user_id",
        as: "store",
      });
      User.hasMany(models.OtpVerification, {
        foreignKey: "user_id",
        as: "otps",
      });
      // define association here
    }
  }
  User.init({
    full_name: DataTypes.STRING,
    email: DataTypes.STRING,
    phone: DataTypes.STRING,
    password: DataTypes.STRING,
    role: DataTypes.ENUM,
    is_verified: DataTypes.BOOLEAN,
    status: DataTypes.ENUM
  }, {
    sequelize,
    modelName: 'User',
  });
  return User;
};