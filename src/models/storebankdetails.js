'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class StoreBankDetails extends Model {
    static associate(models) {
      StoreBankDetails.belongsTo(models.Store, {
        foreignKey: 'store_id',
        as: 'store',
        onDelete: 'CASCADE',
      });
    }
  }

  StoreBankDetails.init(
    {
      store_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      account_holder_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      bank_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      account_number: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      ifsc_code: {
        type: DataTypes.STRING(11),
        allowNull: false,
        validate: {
          len: [11, 11],
        },
      },

      branch_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      status: {
        type: DataTypes.ENUM(
          'pending',
          'approved',
          'rejected'
        ),
        allowNull: false,
        defaultValue: 'pending',
      },
    },
    {
      sequelize,
      modelName: 'StoreBankDetails',
      tableName: 'StoreBankDetails',
    }
  );

  return StoreBankDetails;
};