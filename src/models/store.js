'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Store extends Model {
    static associate(models) {
      Store.belongsTo(models.User, {
        foreignKey: "user_id",
        as: "owner",
        onDelete: "CASCADE",
      });
      Store.hasOne(models.StoreBankDetails, {
        foreignKey: "store_id",
        as: "bankDetails",
      });
      Store.hasMany(models.StoreFile, {
        foreignKey: "store_id",
        as: "files",
      });
    }
  }

  Store.init(
    {
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      store_name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },

      store_slug: {
        type: DataTypes.STRING,
        unique: true,
      },

      logo: {
        type: DataTypes.STRING,
      },

      banner: {
        type: DataTypes.STRING,
      },

      description: {
        type: DataTypes.TEXT,
      },

      // ======================
      // Business Information
      // ======================

      business_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      business_type: {
        type: DataTypes.ENUM(
          "Individual",
          "Proprietorship",
          "Partnership",
          "LLP",
          "Private Limited",
          "Public Limited",
          "Other"
        ),
        allowNull: false,
      },

      pan_number: {
        type: DataTypes.STRING(10),
        allowNull: false,
        unique: true,
        validate: {
          len: [10, 10],
        },
      },

      gst_number: {
        type: DataTypes.STRING(15),
        allowNull: true,
        unique: true,
        validate: {
          len: [15, 15],
        },
      },

      // ======================
      // Store Information
      // ======================

      store_description: {
        type: DataTypes.TEXT,
      },

      business_category: {
        type: DataTypes.STRING,
      },

      store_support_email: {
        type: DataTypes.STRING,
        validate: {
          isEmail: true,
        },
      },

      store_support_phone: {
        type: DataTypes.STRING(15),
      },

      business_website: {
        type: DataTypes.STRING,
        validate: {
          isUrl: true,
        },
      },

      // ======================
      // Approval Status
      // ======================

      status: {
        type: DataTypes.ENUM(
          "pending",
          "approved",
          "rejected",
          "blocked"
        ),
        allowNull: false,
        defaultValue: "pending",
      },
    },
    {
      sequelize,
      modelName: "Store",
    }
  );

  return Store;
};
