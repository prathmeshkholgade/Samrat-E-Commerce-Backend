'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Products', {
      id: {
        autoIncrement: true,
        type: Sequelize.INTEGER,
        primaryKey: true,
        allowNull: false,
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,

        references: {
          model: "Users",
          key: "id"
        }
      },
      store_id: {
        allowNull: false,

        type: Sequelize.INTEGER,
        references: {
          model: "Stores",
          key: "id"
        }
      },
      name: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      slug: {
        type: Sequelize.STRING(255),
        allowNull: false,
        unique: true,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      discount_price: {
        type: Sequelize.DECIMAL(10, 2),
      },
      thumbnail: {
        type: Sequelize.STRING,
      },
      status: {
        type: Sequelize.ENUM(
          "draft",
          "active",
          "inactive",
          "out_of_stock",
          "pending",
          "approved",
          "rejected",
        ),
        defaultValue: "draft",
      },

      price: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
      compareAtPrice: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      sku: {
        type: Sequelize.STRING(100),
        unique: true,
        allowNull: true,
      },
      stock: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        allowNull: false,
      },
      isActive: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
      isFeatured: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      weight: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      metadata: {
        type: Sequelize.JSON,
        allowNull: true,
      },
      categoryId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'Categories', key: 'id' },
        onDelete: 'SET NULL',
      },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
      deletedAt: { type: Sequelize.DATE, allowNull: true }, // soft delete
    });

    await queryInterface.addIndex('Products', ['slug']);
    await queryInterface.addIndex('Products', ['isActive']);
    await queryInterface.addIndex('Products', ['isFeatured']);
    await queryInterface.addIndex('Products', ['categoryId']);
    await queryInterface.addIndex('Products', ['sku']);
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('Products');
  },
};
