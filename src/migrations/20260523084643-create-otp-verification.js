"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("OtpVerifications", {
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

      otp: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      type: {
        type: Sequelize.ENUM(
          "email_verification",
          "forgot_password",
          "phone_verification",
          "login_otp"
        ),
        allowNull: false,
      },

      expires_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },

      is_used: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },

      attempts: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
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

    // Indexes
    await queryInterface.addIndex(
      "OtpVerifications",
      ["user_id"]
    );

    await queryInterface.addIndex(
      "OtpVerifications",
      ["type"]
    );

    await queryInterface.addIndex(
      "OtpVerifications",
      ["expires_at"]
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("OtpVerifications");

    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_OtpVerifications_type";'
    );
  },
};