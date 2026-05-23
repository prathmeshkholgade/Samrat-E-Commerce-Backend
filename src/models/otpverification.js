"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class OtpVerification extends Model {
    static associate(models) {

      OtpVerification.belongsTo(models.User, {
        foreignKey: "user_id",
        as: "user",
      });

    }
  }

  OtpVerification.init(
    {
      user_id: {
        type: DataTypes.INTEGER,
        references: {
          model: "Users",
          id: "key"
        },
        allowNull: false,
        onDelete: 'CASCADE',
      },

      otp: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      type: {
        type: DataTypes.ENUM(
          "email_verification",
          "forgot_password",
          "phone_verification",
          "login_otp"
        ),
        allowNull: false,
      },

      expires_at: {
        type: DataTypes.DATE,
        allowNull: false,
      },

      is_used: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },

      attempts: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
    },
    {
      sequelize,
      modelName: "OtpVerification",
    }
  );

  return OtpVerification;
};