'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Order extends Model {
    static associate(models) {
      Order.belongsTo(models.User, {
        foreignKey: "user_id",
        as: "user",
      });

      Order.belongsTo(models.Store, {
        foreignKey: "store_id",
        as: "store",
      });

      Order.belongsTo(models.Address, {
        foreignKey: "address_id",
        as: "address",
      });

      Order.hasMany(models.OrderItem, {
        foreignKey: "order_id",
        as: "items",
      });
      Order.hasMany(models.Review, {
        foreignKey: "order_id",
        as: "reviews",
      });
    }
  }

  Order.init(
    {
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      store_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      address_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      total_amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },

      delivery_charge: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0,
      },

      final_amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },

      status: {
        type: DataTypes.ENUM(
          "pending",
          "confirmed",
          "processing",
          "shipped",
          "out_for_delivery",
          "delivered",
          "cancelled",
          "returned",
          "refunded"
        ),
        defaultValue: "pending",
      },

      payment_method: {
        type: DataTypes.ENUM("cod", "online"),
        defaultValue: "cod",
      },

      payment_status: {
        type: DataTypes.ENUM(
          "pending",
          "paid",
          "failed"
        ),
        defaultValue: "pending",
      },
    },
    {
      sequelize,
      modelName: 'Order',
      tableName: 'orders',
      freezeTableName: true,
      underscored: true,
    }
  );

  return Order;
};
