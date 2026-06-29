'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class StoreFile extends Model {
    static associate(models) {
      StoreFile.belongsTo(models.Store, {
        foreignKey: 'store_id',
        as: 'store',
        onDelete: 'CASCADE',
      });
    }
  }

  StoreFile.init(
    {
      store_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      file_type: {
        type: DataTypes.ENUM(
          'logo',
          'banner',
          'pan_card',
          'aadhar_card',
          'gst_certificate',
          'business_certificate',
          'cancelled_cheque',
          'other'
        ),
        allowNull: false,
      },

      file_url: {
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

      remarks: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'StoreFile',
      tableName: 'StoreFiles',
    }
  );

  return StoreFile;
};
