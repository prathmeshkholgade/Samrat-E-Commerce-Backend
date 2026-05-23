'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Store extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Store.belongsTo(models.User, {
        foreignKey: "user_id",
        as: "owner",
      });
      // define association here
    }
  }
  Store.init({
    user_id: DataTypes.INTEGER,
    store_name: DataTypes.STRING,
    store_slug: DataTypes.STRING,
    logo: DataTypes.STRING,
    banner: DataTypes.STRING,
    description: DataTypes.TEXT,
    status: DataTypes.ENUM
  }, {
    sequelize,
    modelName: 'Store',
  });
  return Store;
};