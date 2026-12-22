import mongoos from "mongoose"
const studentSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: [true, "First name is required"],
        trim: true,
    },
    lastName: {
        type: String,
        required: [true, "Last name is required"],
        trim: true,
    },
    admissionNo: {
        type: String,
        required: [true, "Admission number is required"],
        unique: true,
        trim: true,
    },
    gender: {
        type: String,
        enum: ['male', 'female', 'other'],
        required: [true, "Gender is required"],
    },
    dateOfBirth: {
        type: Date,
        required: [true, "Date of birth is required"],
    },
    guardianName: {
        type: String,
        trim: true,
    },
    guardianPhone: {
        type: String,
         trim: true,
    },
    address: {
        type: String,
        trim: true,
    },
    classRoom: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Class",   
    },
},
    { timestamps: true }
);

const Student = mongoos.model("Student", studentSchema);
export default Student;