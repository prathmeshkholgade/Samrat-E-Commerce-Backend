require("dotenv").config()
const app = require("./src/app");




const port = process.env.PORT || 8080;

app.listen(port, () => {
    console.log(`server is listing to port ${port}`);
});





