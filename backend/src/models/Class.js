import mongoose from "mongoose";
const classSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Class name is required"],
        unique: true,
        trim: true,
    },
    gradeLevel: {
        type: Number,
        required: [true, "Grade level is required"],
        min: [1, "Grade level must be at least 1"],
        max: [12, "Grade level cannot exceed 12"],
    },
    academicYear: {
        type: String,
        required: [true, "Academic year is required"],
        trim: true,
    },
    teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
    },

},
    { timestamps: true,}
)
const Class = mongoose.model("Class", classSchema);
export default Class;