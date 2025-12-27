const mongoose = require('mongoose');
require('dotenv').config();

function connectDb(){
    mongoose.connect(process.env.MONGOODB_URL).then(()=>console.log("your are connected to db")).catch((error)=>{
        console.log(error);
    })
}

module.exports = connectDb;