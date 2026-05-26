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
      User.hasMany(models.Address, {
        foreignKey: "user_id",
        as: "addresses",
      });
      User.hasMany(models.Review, {
        foreignKey: "user_id",
        as: "reviews",
      });
      // define association here
    }
  }
  User.init({
    full_name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false },
    phone: { allowNull: false, type: DataTypes.STRING },
    password: { type: DataTypes.STRING, allowNull: false },
    role: {
      type: DataTypes.ENUM("customer", "seller", "admin"),
      allowNull: false,
      defaultValue: "customer",
    },
    is_verified: { type: DataTypes.BOOLEAN, allowNull: false },
    status: {
      type: DataTypes.ENUM("active", "blocked", "deleted"), defaultValue: "active"

    },
    onboarding_step: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0
    }

  }, {
    sequelize,
    modelName: 'User',
  });
  return User;
};