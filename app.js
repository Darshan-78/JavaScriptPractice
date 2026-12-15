// Array to store student records
let students = [];

// Variable to track which student is being edited
let editIndex = -1;

// Getting HTML elements
const studentForm = document.getElementById("studentForm");
const studentTable = document.getElementById("studentTable");
const studentCount = document.getElementById("studentCount");

const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");

// Function to display student records
function displayStudents() {

    studentTable.innerHTML = "";

    if (students.length === 0) {
        studentTable.innerHTML = `
            <tr>
                <td colspan="7">No student records found.</td>
            </tr>
        `;
    }

    students.forEach(function(student, index) {

        let row = document.createElement("tr");

        const values = [
            index + 1,
            student.firstName + " " + student.lastName,
            student.rollNumber,
            student.age,
            student.department,
            student.semester
        ];

        values.forEach(function(value) {
            let cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        let actionCell = document.createElement("td");

        let editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.addEventListener("click", function() {
            editStudent(index);
        });

        let deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {
            deleteStudent(index);
        });

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);

        studentTable.appendChild(row);
    });

    studentCount.textContent = "Total Students: " + students.length;
}


// Function to add or update a student
studentForm.addEventListener("submit", function(event) {

    event.preventDefault();

    // Getting values from HTML form
    let firstName = document.getElementById("firstName").value.trim();
    let lastName = document.getElementById("lastName").value.trim();
    let rollNumber = document.getElementById("rollNumber").value.trim();
    let age = Number(document.getElementById("age").value);
    let department = document.getElementById("department").value;
    let semester = document.getElementById("semester").value;

    // Basic validation
    if (!firstName || !lastName || !rollNumber ||
        !department || !semester || !Number.isInteger(age) ||
        age < 1 || age > 100) {

        alert("Please enter valid student details.");
        return;
    }

    // Check duplicate roll number
    let duplicate = students.some(function(student, index) {
        return student.rollNumber.toLowerCase() === rollNumber.toLowerCase()
            && index !== editIndex;
    });

    if (duplicate) {
        alert("This Roll Number already exists!");
        return;
    }

    // Creating student object
    let student = {
        firstName: firstName,
        lastName: lastName,
        rollNumber: rollNumber,
        age: age,
        department: department,
        semester: Number(semester)
    };

    if (editIndex === -1) {

        // Add new student
        students.push(student);
        alert("Student added successfully!");

    } else {

        // Update existing student
        students[editIndex] = student;
        alert("Student updated successfully!");

        editIndex = -1;
        submitBtn.textContent = "Add Student";
        cancelBtn.hidden = true;
    }

    // Reset form and update table
    studentForm.reset();
    displayStudents();
});


// Function to edit student details
function editStudent(index) {

    let student = students[index];

    document.getElementById("firstName").value = student.firstName;
    document.getElementById("lastName").value = student.lastName;
    document.getElementById("rollNumber").value = student.rollNumber;
    document.getElementById("age").value = student.age;
    document.getElementById("department").value = student.department;
    document.getElementById("semester").value = student.semester;

    editIndex = index;

    submitBtn.textContent = "Update Student";
    cancelBtn.hidden = false;
}


// Function to delete student record
function deleteStudent(index) {

    let confirmDelete = confirm("Are you sure you want to delete this student?");

    if (confirmDelete) {

        students.splice(index, 1);

        // Exit edit mode if the edited record is deleted
        if (editIndex === index) {
            resetForm();
        } else if (editIndex > index) {
            editIndex--;
        }

        displayStudents();

        alert("Student deleted successfully!");
    }
}


// Function to reset the form
function resetForm() {

    studentForm.reset();

    editIndex = -1;

    submitBtn.textContent = "Add Student";
    cancelBtn.hidden = true;
}


// Cancel edit button
cancelBtn.addEventListener("click", resetForm);


// Initial display
displayStudents();