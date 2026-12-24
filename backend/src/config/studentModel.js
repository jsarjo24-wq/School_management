// TEMPORARY WORKAROUND
// models/Student.js has a typo on line 1: it says `import mongoos from "mongoose"`
// but line 2 uses `mongoose`, so importing it crashes with
// "ReferenceError: mongoose is not defined".
// Making `mongoose` a global first lets the unchanged file load.
//
// Once the typo is fixed: delete this file and mongooseGlobal.js, and import
// "../models/Student.js" directly. Leaving them in place is harmless.
import "./mongooseGlobal.js"; // must stay above the Student import
import Student from "../models/Student.js";

export default Student;
