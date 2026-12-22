import mongoose from "mongoose"
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
        trim: true,
        minlength: [2, "Name must be at least 2 characters long"]},
        email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
       match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    password: {
        type: String,
        required: [true, "Password is required"],
        minlength: [6, "Password must be at least 6 characters long"],
        select: false       
    },
    role: {
        type: String,
        enum: ['admin', 'teacher'],
        required: [true, "Role is required"],
        default: 'teacher'
    },
},
{ timestamps: true });

const User = mongoose.model("User", userSchema);
export default User;