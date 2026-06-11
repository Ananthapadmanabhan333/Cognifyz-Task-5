const { v4: uuidv4 } = require('uuid');

// In-memory data store for testing
let students = [
  {
    id: uuidv4(),
    fullName: "John Doe",
    email: "john.doe@example.com",
    phoneNumber: "1234567890",
    collegeName: "Tech University",
    branch: "Computer Science",
    yearOfStudy: "3rd Year",
    domain: "Web Development",
    skills: ["HTML", "CSS", "JS", "React"],
    registrationDate: new Date().toISOString(),
    status: "Active"
  },
  {
    id: uuidv4(),
    fullName: "Jane Smith",
    email: "jane.smith@example.com",
    phoneNumber: "0987654321",
    collegeName: "State College",
    branch: "Information Technology",
    yearOfStudy: "4th Year",
    domain: "Data Science",
    skills: ["Python", "SQL", "Pandas"],
    registrationDate: new Date().toISOString(),
    status: "Active"
  }
];

class StudentModel {
  static getAll() {
    return students;
  }

  static getById(id) {
    return students.find(student => student.id === id);
  }

  static create(studentData) {
    const newStudent = {
      id: uuidv4(),
      ...studentData,
      registrationDate: new Date().toISOString()
    };
    students.push(newStudent);
    return newStudent;
  }

  static update(id, updateData) {
    const index = students.findIndex(student => student.id === id);
    if (index === -1) return null;
    
    // Merge existing data with updates, preserving id and registrationDate
    students[index] = { ...students[index], ...updateData, id: students[index].id, registrationDate: students[index].registrationDate };
    return students[index];
  }

  static delete(id) {
    const index = students.findIndex(student => student.id === id);
    if (index === -1) return false;
    
    students.splice(index, 1);
    return true;
  }
}

module.exports = StudentModel;
