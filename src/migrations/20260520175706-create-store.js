"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Stores", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },

      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "Users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      store_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      store_slug: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },

      logo: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      banner: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      status: {
        type: Sequelize.ENUM(
          "pending",
          "approved",
          "rejected",
          "blocked"
        ),
        defaultValue: "pending",
      },

      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },

      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("Stores");

    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_Stores_status";'
    );
  },
};