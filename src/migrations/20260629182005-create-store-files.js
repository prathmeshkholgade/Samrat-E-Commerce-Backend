'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('StoreFiles', {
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

      file_type: {
        type: Sequelize.ENUM(
          'logo',
          'banner',
          'pan_card',
          'aadhar_card',
          'gst_certificate',
          'business_certificate',
          'cancelled_cheque',
          'other'
        ),
        allowNull: false,
      },

      file_url: {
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

      remarks: {
        type: Sequelize.TEXT,
        allowNull: true,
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
    await queryInterface.dropTable('StoreFiles');

    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_StoreFiles_file_type";'
    );

    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_StoreFiles_status";'
    );
  },
};
