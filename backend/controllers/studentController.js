const StudentModel = require('../models/studentModel');

// GET /api/students
// Supports optional query parameters: search, domain, status
exports.getAllStudents = (req, res, next) => {
  try {
    let students = StudentModel.getAll();
    const { search, domain, status } = req.query;

    if (search) {
      const lowerSearch = search.toLowerCase();
      students = students.filter(student => 
        student.fullName.toLowerCase().includes(lowerSearch) ||
        student.email.toLowerCase().includes(lowerSearch) ||
        student.skills.some(skill => skill.toLowerCase().includes(lowerSearch))
      );
    }

    if (domain) {
      students = students.filter(student => student.domain === domain);
    }

    if (status) {
      students = students.filter(student => student.status === status);
    }

    res.status(200).json({
      success: true,
      message: "Students fetched successfully",
      count: students.length,
      data: students
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/students/:id
exports.getStudentById = (req, res, next) => {
  try {
    const student = StudentModel.getById(req.params.id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }
    res.status(200).json({
      success: true,
      message: "Student fetched successfully",
      data: student
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/students
exports.createStudent = (req, res, next) => {
  try {
    const { fullName, email, phoneNumber, collegeName, branch, yearOfStudy, domain, skills, status } = req.body;
    
    // Basic validation
    if (!fullName || !email || !phoneNumber || !domain) {
      return res.status(400).json({
        success: false,
        message: "Validation failed: Missing required fields (fullName, email, phoneNumber, domain)"
      });
    }

    // Convert skills to array if it's a comma-separated string
    let parsedSkills = skills;
    if (typeof skills === 'string') {
        parsedSkills = skills.split(',').map(s => s.trim()).filter(s => s);
    } else if (!Array.isArray(skills)) {
        parsedSkills = [];
    }

    const newStudent = StudentModel.create({
      fullName,
      email,
      phoneNumber,
      collegeName,
      branch,
      yearOfStudy,
      domain,
      skills: parsedSkills,
      status: status || 'Active'
    });

    res.status(201).json({
      success: true,
      message: "Student created successfully",
      data: newStudent
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/students/:id
exports.updateStudent = (req, res, next) => {
  try {
    // Process skills if provided
    let updateData = { ...req.body };
    if (updateData.skills && typeof updateData.skills === 'string') {
        updateData.skills = updateData.skills.split(',').map(s => s.trim()).filter(s => s);
    }

    const updatedStudent = StudentModel.update(req.params.id, updateData);
    
    if (!updatedStudent) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Student updated successfully",
      data: updatedStudent
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/students/:id
exports.deleteStudent = (req, res, next) => {
  try {
    const deleted = StudentModel.delete(req.params.id);
    
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Student deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};
