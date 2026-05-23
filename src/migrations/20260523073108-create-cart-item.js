"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("cart_items", {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },

      cartId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "Carts",
          key: "id",
        },
        onDelete: "CASCADE",
      },

      productId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "Products",
          key: "id",
        },
        onDelete: "CASCADE",
      },

      // Multi vendor
      storeId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "Stores",
          key: "id",
        },
        onDelete: "CASCADE",
      },

      quantity: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },

      // Snapshot price
      priceAtAdd: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
      },

      originalPrice: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: true,
      },

      discountAmount: {
        type: Sequelize.DECIMAL(12, 2),
        defaultValue: 0.00,
      },

      totalAmount: {
        type: Sequelize.DECIMAL(12, 2),
        defaultValue: 0.00,
      },

      // Variant info
      selectedVariant: {
        type: Sequelize.JSON,
        allowNull: true,
      },

      // Product snapshot
      productSnapshot: {
        type: Sequelize.JSON,
        allowNull: true,
      },

      isAvailable: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },

      savedForLater: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },

      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },

      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    await queryInterface.addIndex("cart_items", ["cartId"]);

    await queryInterface.addIndex("cart_items", ["productId"]);

    await queryInterface.addIndex("cart_items", ["storeId"]);

    await queryInterface.addIndex(
      "cart_items",
      ["cartId", "productId"],
      {
        unique: true,
        name: "unique_product_per_cart",
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("cart_items");
  },
};