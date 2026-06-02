"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn("orders", "status", {
      type: Sequelize.ENUM(
        "pending",
        "confirmed",
        "packed",
        "processing",
        "shipped",
        "out_for_delivery",
        "delivered",
        "cancelled",
        "returned",
        "refunded"
      ),
      defaultValue: "pending",
    });

    await queryInterface.sequelize.query(
      "UPDATE orders SET status = 'processing' WHERE status = 'packed'"
    );

    await queryInterface.changeColumn("orders", "status", {
      type: Sequelize.ENUM(
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "out_for_delivery",
        "delivered",
        "cancelled",
        "returned",
        "refunded"
      ),
      defaultValue: "pending",
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.changeColumn("orders", "status", {
      type: Sequelize.ENUM(
        "pending",
        "confirmed",
        "packed",
        "processing",
        "shipped",
        "out_for_delivery",
        "delivered",
        "cancelled",
        "returned",
        "refunded"
      ),
      defaultValue: "pending",
    });

    await queryInterface.sequelize.query(
      "UPDATE orders SET status = 'packed' WHERE status = 'processing'"
    );
    await queryInterface.sequelize.query(
      "UPDATE orders SET status = 'shipped' WHERE status = 'out_for_delivery'"
    );
    await queryInterface.sequelize.query(
      "UPDATE orders SET status = 'cancelled' WHERE status IN ('returned', 'refunded')"
    );

    await queryInterface.changeColumn("orders", "status", {
      type: Sequelize.ENUM(
        "pending",
        "confirmed",
        "packed",
        "shipped",
        "delivered",
        "cancelled"
      ),
      defaultValue: "pending",
    });
  },
};
