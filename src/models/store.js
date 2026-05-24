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
        onDelete: "CASCADE"
      });
      // define association here
    }
  }
  Store.init({
    user_id: { type: DataTypes.INTEGER, allowNull: false, },
    store_name: { type: DataTypes.STRING, allowNull: false },
    store_slug: DataTypes.STRING,
    logo: DataTypes.STRING,
    banner: DataTypes.STRING,
    description: DataTypes.TEXT,
    status: {
      type: DataTypes.ENUM(
        "pending",
        "approved",
        "rejected",
        "blocked"
      ),
      defaultValue: "pending",
    }
  }, {
    sequelize,
    modelName: 'Store',
  });
  return Store;
};