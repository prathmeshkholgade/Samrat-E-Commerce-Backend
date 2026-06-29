'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('StoreBankDetails', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },

      store_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Stores',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },

      account_holder_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      bank_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      account_number: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      ifsc_code: {
        type: Sequelize.STRING(11),
        allowNull: false,
      },

      branch_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      status: {
        type: Sequelize.ENUM(
          'pending',
          'approved',
          'rejected'
        ),
        allowNull: false,
        defaultValue: 'pending',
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
    await queryInterface.dropTable('StoreBankDetails');

    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_StoreBankDetails_status";'
    );
  },
};
