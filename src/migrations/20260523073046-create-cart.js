"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("carts", {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },

      // Logged in user
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "Users",
          key: "id",
        },
        onDelete: "CASCADE",
      },

      // Guest cart support
      sessionId: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      status: {
        type: Sequelize.ENUM(
          "active",
          "merged",
          "ordered",
          "abandoned",
          "expired"
        ),
        defaultValue: "active",
        allowNull: false,
      },

      couponCode: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },

      subtotalAmount: {
        type: Sequelize.DECIMAL(12, 2),
        defaultValue: 0.00,
      },

      taxAmount: {
        type: Sequelize.DECIMAL(12, 2),
        defaultValue: 0.00,
      },

      shippingAmount: {
        type: Sequelize.DECIMAL(12, 2),
        defaultValue: 0.00,
      },

      discountAmount: {
        type: Sequelize.DECIMAL(12, 2),
        defaultValue: 0.00,
      },

      totalAmount: {
        type: Sequelize.DECIMAL(12, 2),
        defaultValue: 0.00,
      },

      currency: {
        type: Sequelize.STRING(10),
        defaultValue: "INR",
      },

      notes: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      deviceType: {
        type: Sequelize.ENUM("web", "android", "ios"),
        defaultValue: "web",
      },

      ipAddress: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      expiresAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      lastActivityAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },

      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },

      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    await queryInterface.addIndex("carts", ["userId"]);

    await queryInterface.addIndex("carts", ["sessionId"]);

    await queryInterface.addIndex("carts", ["status"]);

    await queryInterface.addIndex("carts", ["expiresAt"]);
  },

  async down(queryInterface) {
    await queryInterface.dropTable("carts");

    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_carts_status";'
    );

    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_carts_deviceType";'
    );
  },
};