'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {

  class Review extends Model {

    static associate(models) {

      Review.belongsTo(models.User, {
        foreignKey: "user_id",
        as: "user",
      });

      Review.belongsTo(models.Product, {
        foreignKey: "product_id",
        as: "product",
      });

      Review.belongsTo(models.Order, {
        foreignKey: "order_id",
        as: "order",
      });

    }

  }

  Review.init(
    {

      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      product_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      order_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      rating: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 1,
          max: 5,
        },
      },

      review: {
        type: DataTypes.TEXT,
      },

    },
    {
      sequelize,
      modelName: 'Review',
      tableName: 'reviews',
      freezeTableName: true,
      underscored: true,
    }
  );

  return Review;

};