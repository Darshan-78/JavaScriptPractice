// 1. Get HTML elements
const studentForm = document.getElementById("studentForm");
const studentTable = document.getElementById("studentTable");

const searchInput = document.getElementById("searchInput");
const branchFilter = document.getElementById("branchFilter");

const totalStudents = document.getElementById("totalStudents");
const averageMarks = document.getElementById("averageMarks");
const passedStudents = document.getElementById("passedStudents");

const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const noResults = document.getElementById("noResults");

const formHeading = document.querySelector(".form-section h2");
const formInputs = document.querySelectorAll("#studentForm input, #studentForm select");
const errorElements = document.getElementsByClassName("error");

// 2. Store student records
let students = [];
let editingEnrollment = null;

// 3. Calculate grade
function calculateGrade(marks) {
    if (marks >= 90) return "A+";
    if (marks >= 80) return "A";
    if (marks >= 70) return "B";
    if (marks >= 60) return "C";
    if (marks >= 50) return "D";
    if (marks >= 40) return "E";
    return "F";
}

// 4. Calculate pass or fail
function calculateResult(marks) {
    return marks >= 40 ? "Pass" : "Fail";
}

// 5. Display an error message
function showError(index, message) {
    errorElements[index].textContent = message;
    errorElements[index].style.display = "block";
}

// 6. Clear all error messages
function clearErrors() {
    for (let i = 0; i < errorElements.length; i++) {
        errorElements[i].textContent = "";
        errorElements[i].style.display = "none";
    }
}

// 7. Validate student form
function validateStudent(student) {
    clearErrors();

    let valid = true;

    if (!student.name) {
        showError(0, "Please enter student name.");
        valid = false;
    }

    if (!student.enrollment) {
        showError(1, "Please enter enrollment number.");
        valid = false;
    } else {
        const duplicate = students.some(item =>
            item.enrollment.toLowerCase() === student.enrollment.toLowerCase() &&
            item.enrollment !== editingEnrollment
        );

        if (duplicate) {
            showError(1, "Enrollment number already exists.");
            valid = false;
        }
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(student.email)) {
        showError(2, "Please enter a valid email.");
        valid = false;
    }

    if (!student.branch) {
        showError(3, "Please select a branch.");
        valid = false;
    }

    if (!student.semester) {
        showError(4, "Please select a semester.");
        valid = false;
    }

    if (student.marks === "" || !Number.isFinite(Number(student.marks)) ||
        Number(student.marks) < 0 || Number(student.marks) > 100) {
        showError(5, "Marks must be between 0 and 100.");
        valid = false;
    }

    return valid;
}

// 8. Add or update a student
studentForm.addEventListener("submit", function(event) {
    event.preventDefault();

    // FormData reads values using the HTML name attributes
    const formData = new FormData(studentForm);

    const student = {
        name: formData.get("studentName").trim(),
        enrollment: formData.get("enrollment").trim(),
        email: formData.get("email").trim(),
        branch: formData.get("branch"),
        semester: formData.get("semester"),
        marks: Number(formData.get("marks"))
    };

    // Keep marks blank if the user did not enter anything
    if (formData.get("marks").trim() === "") {
        student.marks = "";
    }

    if (!validateStudent(student)) {
        return;
    }

    if (editingEnrollment === null) {
        students.push(student);
        alert("Student registered successfully!");
    } else {
        const index = students.findIndex(
            item => item.enrollment === editingEnrollment
        );

        if (index !== -1) {
            students[index] = student;
            alert("Student updated successfully!");
        }
    }

    resetForm();
    displayStudents();
    updateStatistics();
});

// 9. Display student records in the table
function displayStudents() {
    const searchText = searchInput.value.toLowerCase().trim();
    const selectedBranch = branchFilter.value;

    // Search and filter records
    const filteredStudents = students.filter(student => {
        const matchesSearch =
            student.name.toLowerCase().includes(searchText) ||
            student.enrollment.toLowerCase().includes(searchText);

        const matchesBranch =
            selectedBranch === "" || student.branch === selectedBranch;

        return matchesSearch && matchesBranch;
    });

    // Clear previous table rows
    studentTable.innerHTML = "";

    noResults.hidden = filteredStudents.length !== 0;

    // Use map() to prepare display data
    const rows = filteredStudents.map((student, index) => ({
        student,
        serial: index + 1,
        grade: calculateGrade(student.marks),
        result: calculateResult(student.marks)
    }));

    // Create table rows
    rows.forEach(item => {
        const student = item.student;
        const row = document.createElement("tr");

        if (student.marks > 90) {
            row.classList.add("high-scorer");
        }

        const values = [
            item.serial,
            student.name,
            student.enrollment,
            student.email,
            student.branch,
            student.semester,
            student.marks,
            item.grade,
            item.result
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        // Pass or fail styling
        const resultCell = row.children[8];
        resultCell.classList.add(item.result.toLowerCase());

        // Create edit button
        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.dataset.enrollment = student.enrollment;

        // Create delete button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.dataset.enrollment = student.enrollment;

        actionCell.append(editButton, deleteButton);
        row.appendChild(actionCell);

        studentTable.appendChild(row);
    });
}

// 10. Search students
searchInput.addEventListener("input", displayStudents);

// 11. Filter students by branch
branchFilter.addEventListener("change", displayStudents);

// 12. Handle edit and delete using event delegation
studentTable.addEventListener("click", function(event) {
    const button = event.target.closest("button");

    if (!button) return;

    // Demonstrate DOM traversal
    const row = button.parentElement.parentElement;
    const rowCells = row.children;

    const enrollment = button.dataset.enrollment;

    if (button.classList.contains("edit-btn")) {
        editStudent(enrollment);
    }

    if (button.classList.contains("delete-btn")) {
        deleteStudent(enrollment);
    }
});

// 13. Edit student details
function editStudent(enrollment) {
    const student = students.find(
        item => item.enrollment === enrollment
    );

    if (!student) return;

    document.getElementById("studentName").value = student.name;
    document.getElementById("enrollment").value = student.enrollment;
    document.getElementById("email").value = student.email;
    document.getElementById("branch").value = student.branch;
    document.getElementById("semester").value = student.semester;
    document.getElementById("marks").value = student.marks;

    editingEnrollment = enrollment;

    submitBtn.textContent = "Update Student";
    cancelBtn.hidden = false;
    formHeading.textContent = "Edit Student";

    clearErrors();
    studentForm.scrollIntoView({ behavior: "smooth" });
}

// 14. Delete student
function deleteStudent(enrollment) {
    const confirmed = confirm("Are you sure you want to delete this student?");

    if (!confirmed) return;

    const index = students.findIndex(
        item => item.enrollment === enrollment
    );

    if (index !== -1) {
        students.splice(index, 1);
    }

    if (editingEnrollment === enrollment) {
        resetForm();
    }

    displayStudents();
    updateStatistics();
}

// 15. Update dashboard statistics
function updateStatistics() {
    totalStudents.textContent = students.length;

    let totalMarks = 0;

    for (let i = 0; i < students.length; i++) {
        totalMarks += students[i].marks;
    }

    const average = students.length === 0
        ? 0
        : (totalMarks / students.length).toFixed(2);

    averageMarks.textContent = average;

    const passed = students.filter(
        student => student.marks >= 40
    );

    passedStudents.textContent = passed.length;
}

// 16. Reset form
function resetForm() {
    studentForm.reset();
    editingEnrollment = null;

    submitBtn.textContent = "Add Student";
    cancelBtn.hidden = true;
    formHeading.textContent = "Register Student";

    clearErrors();

    // Demonstrate a while loop
    let index = 0;

    while (index < formInputs.length) {
        formInputs[index].style.borderColor = "#cbd2d9";
        index++;
    }
}

// 17. Cancel edit
cancelBtn.addEventListener("click", resetForm);

// 18. Initial application display
displayStudents();
updateStatistics();