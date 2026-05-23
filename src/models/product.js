'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Product extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Product.init({
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Product name is required' },
        len: { args: [2, 255], msg: 'Name must be 2-255 characters' },
      },
    },
    slug: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: { msg: 'Product slug already exists' },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: { args: [0], msg: 'Price cannot be negative' },
        isDecimal: { msg: 'Price must be a valid number' },
      },
    },
    compareAtPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      validate: {
        min: { args: [0], msg: 'Compare price cannot be negative' },
      },
    },
    sku: {
      type: DataTypes.STRING(100),
      allowNull: true,
      unique: { msg: 'SKU already exists' },
    },
    stock: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: { args: [0], msg: 'Stock cannot be negative' },
        isInt: { msg: 'Stock must be an integer' },
      },
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    isFeatured: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    weight: {
      type: DataTypes.FLOAT,
      allowNull: true,
      validate: {
        min: { args: [0], msg: 'Weight cannot be negative' },
      },
    },
    categoryId: {
      type: DataTypes.INTEGER,
      references: {
        model: "Categories"
      }
    },
    discount_price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true
    },
    thumbnail: {
      type: DataTypes.STRING,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM(
        "draft",
        "active",
        "inactive",
        "out_of_stock"
      ),
      defaultValue: "draft",
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Extra flexible fields: tags, specs, dimensions etc.',
    },
  }, {
    sequelize,
    modelName: 'Product',
  });
  return Product;
};
