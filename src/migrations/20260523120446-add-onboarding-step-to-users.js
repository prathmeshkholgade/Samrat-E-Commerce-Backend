'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    /**
     * Add altering commands here.
     *
     * Example:
     * await queryInterface.createTable('users', { id: Sequelize.INTEGER });
     */
    await queryInterface.addColumn("Users", "onboarding_step", {
      type: Sequelize.INTEGER,
      allowNull: true,
      defaultValue: 0,

    })
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn(
      "Users",
      "onboarding_step"
    );
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
  }
};
