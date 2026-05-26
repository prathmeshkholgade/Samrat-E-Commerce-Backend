'use strict';

module.exports = {

  async up(queryInterface, Sequelize) {

    await queryInterface.addColumn(
      'products',
      'average_rating',
      {
        type: Sequelize.DECIMAL(3, 2),
        defaultValue: 0,
      }
    );

    await queryInterface.addColumn(
      'products',
      'total_reviews',
      {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      }
    );

  },

  async down(queryInterface) {

    await queryInterface.removeColumn(
      'products',
      'average_rating'
    );

    await queryInterface.removeColumn(
      'products',
      'total_reviews'
    );

  },

};