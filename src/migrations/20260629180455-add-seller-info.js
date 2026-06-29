'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("Stores", "pan_number", {
      type: Sequelize.STRING(10),
      allowNull: false,
      unique: true,
    });

    await queryInterface.addColumn("Stores", "business_type", {
      type: Sequelize.ENUM(
        "Individual",
        "Proprietorship",
        "Partnership",
        "LLP",
        "Private Limited",
        "Public Limited",
        "Other"
      ),
      allowNull: false,
    });

    await queryInterface.addColumn("Stores", "business_name", {
      type: Sequelize.STRING,
      allowNull: false,
    });

    await queryInterface.addColumn("Stores", "gst_number", {
      type: Sequelize.STRING(15),
      allowNull: true,
      unique: true,
    });

    await queryInterface.addColumn("Stores", "store_description", {
      type: Sequelize.TEXT,
      allowNull: true,
    });

    await queryInterface.addColumn("Stores", "business_category", {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn("Stores", "store_support_email", {
      type: Sequelize.STRING,
      allowNull: true,
      validate: {
        isEmail: true,
      },
    });

    await queryInterface.addColumn("Stores", "store_support_phone", {
      type: Sequelize.STRING(15),
      allowNull: true,
    });

    await queryInterface.addColumn("Stores", "business_website", {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("Stores", "pan_number");
    await queryInterface.removeColumn("Stores", "business_type");
    await queryInterface.removeColumn("Stores", "business_name");
    await queryInterface.removeColumn("Stores", "gst_number");
    await queryInterface.removeColumn("Stores", "store_description");
    await queryInterface.removeColumn("Stores", "business_category");
    await queryInterface.removeColumn("Stores", "store_support_email");
    await queryInterface.removeColumn("Stores", "store_support_phone");
    await queryInterface.removeColumn("Stores", "business_website");

    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_Stores_business_type";'
    );
  },
};