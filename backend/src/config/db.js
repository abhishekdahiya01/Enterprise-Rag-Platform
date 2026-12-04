import mongoose from "mongoose";

const connectDB = async() =>{
    try{
        const connection = await mongoose.connect(process.env.MONGODB_URL);

        console.log(`MongoDB Connected: ${connection.connection.host}`);
        console.log(`Database Name: ${connection.connection.name}`);

    }catch(error){
        console.log("MongoDB Connection Failed;", error.message);
        process.exit(1);
    }
};

export default connectDB;