"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Cart extends Model {
    static associate(models) {

      // User
      Cart.belongsTo(models.User, {
        foreignKey: "userId",
        as: "user",
      });

      // Cart Items
      Cart.hasMany(models.CartItem, {
        foreignKey: "cartId",
        as: "items",
      });

    }
  }

  Cart.init(
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      sessionId: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      status: {
        type: DataTypes.ENUM(
          "active",
          "merged",
          "ordered",
          "abandoned",
          "expired"
        ),
        defaultValue: "active",
      },

      couponCode: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      subtotalAmount: {
        type: DataTypes.DECIMAL(12, 2),
        defaultValue: 0.00,
      },

      taxAmount: {
        type: DataTypes.DECIMAL(12, 2),
        defaultValue: 0.00,
      },

      shippingAmount: {
        type: DataTypes.DECIMAL(12, 2),
        defaultValue: 0.00,
      },

      discountAmount: {
        type: DataTypes.DECIMAL(12, 2),
        defaultValue: 0.00,
      },

      totalAmount: {
        type: DataTypes.DECIMAL(12, 2),
        defaultValue: 0.00,
      },

      currency: {
        type: DataTypes.STRING,
        defaultValue: "INR",
      },

      notes: {
        type: DataTypes.TEXT,
      },

      deviceType: {
        type: DataTypes.ENUM("web", "android", "ios"),
        defaultValue: "web",
      },

      ipAddress: {
        type: DataTypes.STRING,
      },

      expiresAt: {
        type: DataTypes.DATE,
      },

      lastActivityAt: {
        type: DataTypes.DATE,
      },
    },
    {
      sequelize,
      modelName: "Cart",
      paranoid: true,
    }
  );

  return Cart;
};