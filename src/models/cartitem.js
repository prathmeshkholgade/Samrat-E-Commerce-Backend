"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class CartItem extends Model {
    static associate(models) {

      // Cart
      CartItem.belongsTo(models.Cart, {
        foreignKey: "cartId",
        as: "cart",
      });

      // Product
      CartItem.belongsTo(models.Product, {
        foreignKey: "productId",
        as: "product",
      });

      // Store
      CartItem.belongsTo(models.Store, {
        foreignKey: "storeId",
        as: "store",
      });

    }
  }

  CartItem.init(
    {
      cartId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      productId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      storeId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      quantity: {
        type: DataTypes.INTEGER,
        defaultValue: 1,
      },

      priceAtAdd: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },

      originalPrice: {
        type: DataTypes.DECIMAL(12, 2),
      },

      discountAmount: {
        type: DataTypes.DECIMAL(12, 2),
        defaultValue: 0.00,
      },

      totalAmount: {
        type: DataTypes.DECIMAL(12, 2),
        defaultValue: 0.00,
      },

      selectedVariant: {
        type: DataTypes.JSON,
      },

      productSnapshot: {
        type: DataTypes.JSON,
      },

      isAvailable: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },

      savedForLater: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
    },
    {
      sequelize,
      modelName: "CartItem",
      tableName: "cart_items",
      freezeTableName: true,
    }
  );

  return CartItem;
};