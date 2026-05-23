'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class ProductImage extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      ProductImage.belongsTo(models.Product, {
        foreignKey: "productId",
      });
      // define association here
    }
  }
  ProductImage.init({
    productId: {
      type: DataTypes.INTEGER,
      references: {
        model: "Products",
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    url: {
      type: DataTypes.STRING(2048),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Image URL is required' },
        isUrl: { msg: 'Must be a valid URL' },
      },
    },
    key: {
      type: DataTypes.STRING(512),
      allowNull: false,
      comment: 'S3 key or Cloudinary public_id — used for deletion',
      validate: {
        notEmpty: { msg: 'Storage key is required' },
      },
    },
    altText: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: 'For SEO and accessibility',
    },
    isPrimary: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: 'Main thumbnail image of the product',
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: 'For drag-and-drop image reordering',
    },
    width: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    height: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    mimeType: {
      type: DataTypes.STRING(50),
      allowNull: true,
      validate: {
        isIn: {
          args: [['image/jpeg', 'image/png', 'image/webp', 'image/gif']],
          msg: 'Invalid image type',
        },
      },
    },
    size: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'File size in bytes',
    },
  }, {
    sequelize,
    modelName: 'ProductImage',
  });
  return ProductImage;
};