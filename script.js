const defaultStudents = [
  {name: "AMIT MODAK", roll: "24033460001"},
  {name: "AMIT VERMA", roll: "24033460002"},
  {name: "AMLESH KUMAR YADAV", roll: "24033460003"},
  {name: "ANKIT SHARMA", roll: "24033460004"},
  {name: "BANTI KUMAR DAN", roll: "24033460005"},
  {name: "BEAUTY MANDAL", roll: "24033460006"},
  {name: "KAVITA KUMARI", roll: "24033460007"},
  {name: "KHUSHI KUMARI", roll: "24033460008"},
  {name: "KISHAN KUMAR", roll: "24033460009"},
  {name: "KOUSHAL KISHOR VISHWAKARMA", roll: "24033460010"},
  {name: "MD IBRAR NAWAZ", roll: "24033460011"},
  {name: "MD WASIF ANSARI", roll: "24033460012"},
  {name: "MOHAMAD MANOWAR ALAM", roll: "24033460013"},
  {name: "NITARA RANI", roll: "24033460014"},
  {name: "PRASHANT KESHRI", roll: "24033460015"},
  {name: "PREM KUMAR SHARMA", roll: "24033460016"},
  {name: "PRIYANKA KUMARI", roll: "24033460017"},
  {name: "RAJKUMAR SAW", roll: "24033460018"},
  {name: "RANI KUMARI", roll: "24033460019"},
  {name: "RISHI KUMAR", roll: "24033460020"},
  {name: "ROHIT KUMAR MAHTO", roll: "24033460021"},
  {name: "ROUNAK KUMAR MAHTO", roll: "24033460022"},
  {name: "RUDRA KUMAR", roll: "24033460023"},
  {name: "SABA ALAM", roll: "24033460024"},
  {name: "SAMIT KUMAR JHA", roll: "24033460025"},
  {name: "SATYAM KUMAR", roll: "24033460026"},
  {name: "SHRUTI DWIVEDI", roll: "24033460027"},
  {name: "TUSHAR DUTTA", roll: "24033460028"}
];

function getStudents() {
  let students = localStorage.getItem('attendance_students');
  if (students) {
    return JSON.parse(students);
  } else {
    // Add "present" property for each student
    return defaultStudents.map(s => ({...s, present: false}));
  }
}

function saveStudents(students) {
  localStorage.setItem('attendance_students', JSON.stringify(students));
}

function renderTable() {
  const students = getStudents();
  const tbody = document.getElementById('tableBody');
  tbody.innerHTML = '';
  students.forEach((student, i) => {
    let tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${i+1}</td>
      <td><input type="text" value="${student.name}" onchange="updateStudent(${i}, 'name', this.value)"></td>
      <td><input type="number" value="${student.roll}" onchange="updateStudent(${i}, 'roll', this.value)"></td>
      <td><input type="checkbox" ${student.present ? 'checked' : ''} onchange="updateStudent(${i}, 'present', this.checked)"></td>
      <td><button class="remove-btn" onclick="removeRow(${i})">&#10005;</button></td>
    `;
    tbody.appendChild(tr);
  });
}

function updateStudent(index, field, value) {
  let students = getStudents();
  if (field === 'present') value = !!value;
  students[index][field] = value;
  saveStudents(students);
}

function addStudent() {
  let students = getStudents();
  students.push({name: '', roll: '', present: false});
  saveStudents(students);
  renderTable();
}

function removeRow(index) {
  let students = getStudents();
  students.splice(index, 1);
  saveStudents(students);
  renderTable();
}

function searchTable() {
  const input = document.getElementById("searchInput").value.toLowerCase();
  const tbody = document.getElementById("tableBody");
  Array.from(tbody.rows).forEach(row => {
    let name = row.cells[1].querySelector('input').value.toLowerCase();
    let roll = row.cells[2].querySelector('input').value.toLowerCase();
    row.style.display = (name.includes(input) || roll.includes(input)) ? "" : "none";
  });
}

function downloadPresentPDF() {
  let students = getStudents().filter(s => s.present);
  if (students.length === 0) {
    alert("No present students to download.");
    return;
  }
  // Get subject, teacher, branch
  let subject = document.getElementById('subjectInput').value;
  let teacher = document.getElementById('teacherInput').value;
  let branch = document.getElementById('branchInput').value;

  // Prepare PDF
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  // Get current date in DD/MM/YYYY format
  const today = new Date();
  const dateStr = today.toLocaleDateString('en-GB');

  let y = 15;
  doc.setFontSize(16);
  doc.text("Present Students Attendance", 15, y);

  // Show date on the right side, below heading
  doc.setFontSize(11);
  doc.text("Date: " + dateStr, 200 - 15, y + 8, {align: "right"});

  y += 16;
  if(subject) { doc.text("Subject: " + subject, 15, y); y += 7; }
  if(teacher) { doc.text("Teacher: " + teacher, 15, y); y += 7; }
  if(branch) { doc.text("Branch: " + branch, 15, y); y += 7; }

  y += 2;
  doc.setFontSize(12);
  doc.text("S.NO", 15, y);
  doc.text("STUDENT'S NAME", 30, y);
  doc.text("REG.NO", 120, y);
  y += 6;

  doc.setFontSize(11);
  students.forEach((s, idx) => {
    doc.text(String(idx+1), 15, y);
    doc.text(s.name, 30, y);
    doc.text(s.roll, 120, y);
    y += 6;
    if (y > 280) { doc.addPage(); y = 15; }
  });

  doc.save(`Attendance_${dateStr}.pdf`);
}


// Initial render
renderTable();
function uploadPhoto(event) {
  const file = event.target.files[0];
  const reader = new FileReader();
  reader.onload = function () {
    localStorage.setItem("admin_photo", reader.result);
    document.getElementById("adminPhoto").src = reader.result;
  };
  reader.readAsDataURL(file);
}

window.onload = () => {
  const photo = localStorage.getItem("admin_photo");
  if (photo) document.getElementById("adminPhoto").src = photo;
};
function saveToExcel() {
  const className = document.getElementById("classSelect").value;
  if (!className) {
    alert("Select class first");
    return;
  }

  const students = getStudents();
  const data = students.map((s, i) => ({
    "S.No": i + 1,
    "Name": s.name,
    "Roll No": s.roll,
    "Present": s.present ? "YES" : "NO",
    "Date": new Date().toLocaleDateString("en-GB")
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, className);

  XLSX.writeFile(workbook, `Attendance_${className}.xlsx`);
}
