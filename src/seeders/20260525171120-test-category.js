module.exports = {
  async up(queryInterface) {

    await queryInterface.bulkInsert("Categories", [

      // Electronics
      {
        name: "Mobiles",
        slug: "mobiles",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Laptops",
        slug: "laptops",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Smart Watches",
        slug: "smart-watches",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Headphones",
        slug: "headphones",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Cameras",
        slug: "cameras",
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Fashion
      {
        name: "Men Clothing",
        slug: "men-clothing",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Women Clothing",
        slug: "women-clothing",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Kids Fashion",
        slug: "kids-fashion",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Shoes",
        slug: "shoes",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Bags",
        slug: "bags",
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Home
      {
        name: "Furniture",
        slug: "furniture",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Home Decor",
        slug: "home-decor",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Kitchen Appliances",
        slug: "kitchen-appliances",
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Beauty
      {
        name: "Beauty Products",
        slug: "beauty-products",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Skin Care",
        slug: "skin-care",
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Grocery
      {
        name: "Groceries",
        slug: "groceries",
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Sports
      {
        name: "Sports & Fitness",
        slug: "sports-fitness",
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Books
      {
        name: "Books",
        slug: "books",
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Automotive
      {
        name: "Automotive",
        slug: "automotive",
        createdAt: new Date(),
        updatedAt: new Date(),
      },

    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("Categories", null, {});
  },
};