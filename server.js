require("dotenv").config()
const app = require("./src/app");




const port = process.env.PORT || 3000;

app.listen(port, () => {
    console.log(`server is listing to port ${8080}`);
});


// have  to test crud of address
// have  to test crud of orders
// have  to test crud of reviews
// then next


