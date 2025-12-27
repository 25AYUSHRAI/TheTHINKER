const app = require('./src/app.js')
require('dotenv').config();
const connectDb = require('./src/db/db')
connectDb();


app.listen(3000,()=>{
    console.log("you are connected to the server on the port 3000");
})
