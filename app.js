/* ============================================================
   LIBRA MANAGER — app.js
   All application logic: data store, navigation, CRUD,
   issue/return/fine management, Chart.js with animations,
   counter animation, toast notifications.
   ============================================================ */

// ============================================================
// DARK / LIGHT THEME
// ============================================================
function toggleDashboardTheme() {
  const html = document.getElementById('htmlRoot');
  const icon = document.getElementById('dashThemeIcon');
  const label = document.getElementById('dashThemeLabel');

  const isLight = html.classList.toggle('light');
  if (isLight) {
    html.classList.remove('dark');
    localStorage.setItem('lm-theme', 'light');
    if (icon) icon.textContent = '☀️';
    if (label) label.textContent = 'Light';
  } else {
    html.classList.add('dark');
    localStorage.setItem('lm-theme', 'dark');
    if (icon) icon.textContent = '🌙';
    if (label) label.textContent = 'Dark';
  }
}

// Sync button label on load
(function syncThemeBtn() {
  const html = document.getElementById('htmlRoot');
  const icon = document.getElementById('dashThemeIcon');
  const label = document.getElementById('dashThemeLabel');
  const isLight = html.classList.contains('light');
  if (isLight) html.classList.remove('dark');
  if (!isLight && !html.classList.contains('dark')) html.classList.add('dark');

  if (icon) icon.textContent = isLight ? '☀️' : '🌙';
  if (label) label.textContent = isLight ? 'Light' : 'Dark';
})();

// ============================================================
// DATA STORE
// ============================================================
const defaultBooks = [
  { id: 1, title: 'Clean Code', author: 'Robert C. Martin', isbn: '978-0132350884', genre: 'Technology', copies: 3, available: 2 },
  { id: 2, title: 'The Pragmatic Programmer', author: 'David Thomas', isbn: '978-0135957059', genre: 'Technology', copies: 2, available: 1 },
  { id: 3, title: 'Introduction to Algorithms', author: 'Cormen et al.', isbn: '978-0262033848', genre: 'Mathematics', copies: 4, available: 4 },
  { id: 4, title: 'Sapiens', author: 'Yuval Noah Harari', isbn: '978-0062316097', genre: 'History', copies: 2, available: 2 },
  { id: 5, title: 'Physics of the Future', author: 'Michio Kaku', isbn: '978-0307473332', genre: 'Science', copies: 3, available: 3 },
];

const defaultStudents = [
  { id: 1, name: 'Arjun Sharma', roll: 'CS2024001', email: 'arjun@college.edu', dept: 'Computer Science' },
  { id: 2, name: 'Priya Verma', roll: 'CS2024002', email: 'priya@college.edu', dept: 'Electronics' },
  { id: 3, name: 'Rahul Gupta', roll: 'ME2024001', email: 'rahul@college.edu', dept: 'Mechanical' },
];

const defaultFaculty = [
  { id: 1, name: 'Prof. S. Kumar', empId: 'FAC001', email: 'kumar@college.edu', dept: 'Computer Science' },
  { id: 2, name: 'Dr. M. Singh', empId: 'FAC002', email: 'singh@college.edu', dept: 'Physics' },
];

const defaultIssues = [
  { id: 'ISS-001', bookId: 1, bookTitle: 'Clean Code', borrower: 'Arjun Sharma', borrowerType: 'student', issueDate: '2025-02-01', dueDate: '2025-02-15', status: 'active', finePaid: false },
  { id: 'ISS-002', bookId: 2, bookTitle: 'The Pragmatic Programmer', borrower: 'Prof. S. Kumar', borrowerType: 'faculty', issueDate: '2025-01-20', dueDate: '2025-02-05', status: 'returned', finePaid: true },
];

let books = JSON.parse(localStorage.getItem('lm-books')) || defaultBooks;
let students = JSON.parse(localStorage.getItem('lm-students')) || defaultStudents;
let faculty = JSON.parse(localStorage.getItem('lm-faculty')) || defaultFaculty;
let issues = JSON.parse(localStorage.getItem('lm-issues')) || defaultIssues;

let issueCounter = parseInt(localStorage.getItem('lm-issueCounter')) || 3;
let bookIdCounter = parseInt(localStorage.getItem('lm-bookCounter')) || (books.length + 1);
let studentIdCounter = parseInt(localStorage.getItem('lm-studentCounter')) || (students.length + 1);
let facultyIdCounter = parseInt(localStorage.getItem('lm-facultyCounter')) || (faculty.length + 1);

const FINE_PER_DAY = 5; // ₹5 per day

function saveData() {
  localStorage.setItem('lm-books', JSON.stringify(books));
  localStorage.setItem('lm-students', JSON.stringify(students));
  localStorage.setItem('lm-faculty', JSON.stringify(faculty));
  localStorage.setItem('lm-issues', JSON.stringify(issues));
  localStorage.setItem('lm-issueCounter', issueCounter.toString());
  localStorage.setItem('lm-bookCounter', bookIdCounter.toString());
  localStorage.setItem('lm-studentCounter', studentIdCounter.toString());
  localStorage.setItem('lm-facultyCounter', facultyIdCounter.toString());
}
saveData();

// ============================================================
// NAVIGATION
// ============================================================
const PAGE_TITLES = {
  dashboard: 'Dashboard',
  books: 'Books Management',
  students: 'Students Management',
  faculty: 'Faculty Management',
  issue: 'Issue Book',
  return: 'Return Book',
  history: 'Issue History',
  fines: 'Fine Report',
};

let currentSection = 'dashboard';
let barChartInst = null;
let pieChartInst = null;

function showSection(name) {
  // Hide all sections
  document.querySelectorAll('.section-content').forEach(s => s.classList.add('hidden'));

  // Reset all nav links
  document.querySelectorAll('.nav-link').forEach(n => {
    n.classList.remove('bg-indigo-600', 'text-white', 'active-nav');
    n.classList.add('text-slate-300');
  });

  // Show target section with animation
  const sec = document.getElementById('sec-' + name);
  const nav = document.getElementById('nav-' + name);

  if (sec) {
    sec.classList.remove('hidden', 'fade-in');
    void sec.offsetWidth; // reflow to restart animation
    sec.classList.add('fade-in');
  }

  if (nav) {
    nav.classList.add('bg-indigo-600', 'text-white', 'active-nav');
    nav.classList.remove('text-slate-300');
  }

  document.getElementById('pageTitle').textContent = PAGE_TITLES[name] || name;
  currentSection = name;
  closeSidebar();

  // Section-specific render
  if (name === 'dashboard') refreshDashboard();
  if (name === 'books') renderBooks();
  if (name === 'students') renderStudents();
  if (name === 'faculty') renderFaculty();
  if (name === 'issue') populateIssueDropdowns();
  if (name === 'history') renderHistory();
  if (name === 'fines') renderFines();
}

function toggleSidebar() {
  const sb = document.getElementById('sidebar');
  const ov = document.getElementById('overlay');
  const isHidden = sb.classList.contains('-translate-x-full');
  sb.classList.toggle('-translate-x-full', !isHidden);
  ov.classList.toggle('hidden', !isHidden);
}

function closeSidebar() {
  document.getElementById('sidebar').classList.add('-translate-x-full');
  document.getElementById('overlay').classList.add('hidden');
}

// ============================================================
// ANIMATED COUNTER
// ============================================================
function animateCounter(el, target, duration = 800) {
  const start = performance.now();
  const startVal = 0;

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(startVal + (target - startVal) * eased);
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

// ============================================================
// DASHBOARD
// ============================================================
function refreshDashboard() {
  const totalBooks = books.reduce((s, b) => s + b.copies, 0);
  const availBooks = books.reduce((s, b) => s + b.available, 0);
  const totalMembers = students.length + faculty.length;
  const activeIssues = issues.filter(i => i.status === 'active').length;

  // Animated counters
  animateCounter(document.getElementById('stat-totalBooks'), totalBooks, 900);
  animateCounter(document.getElementById('stat-availBooks'), availBooks, 850);
  animateCounter(document.getElementById('stat-totalStudents'), totalMembers, 800);
  animateCounter(document.getElementById('stat-issuedBooks'), activeIssues, 700);

  renderRecentActivity();
  initCharts(availBooks, totalBooks - availBooks);
}

function renderRecentActivity() {
  const container = document.getElementById('recentActivity');
  const recent = [...issues].reverse().slice(0, 5);

  if (!recent.length) {
    container.innerHTML = '<p class="text-slate-500 text-sm text-center py-8">No activity yet.</p>';
    return;
  }

  container.innerHTML = recent.map(i => `
    <div class="activity-item flex items-center gap-3 p-3 rounded-xl bg-slate-900 border border-slate-700 transition-all hover:border-indigo-500/40">
      <div class="w-8 h-8 rounded-lg ${i.status === 'active' ? 'bg-indigo-600/20' : 'bg-emerald-600/20'} flex items-center justify-center flex-shrink-0">
        <svg class="w-4 h-4 ${i.status === 'active' ? 'text-indigo-400' : 'text-emerald-400'}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${i.status === 'active' ? 'M12 9v3m0 0v3m0-3h3m-3 0H9' : 'M9 12l2 2 4-4'}"/>
        </svg>
      </div>
      <div class="flex-1 min-w-0">
        <p class="text-sm font-medium text-white truncate">${i.bookTitle}</p>
        <p class="text-xs text-slate-400">${i.borrower} &bull; ${i.issueDate}</p>
      </div>
      <span class="badge ${i.status === 'active' ? 'bg-indigo-600/20 text-indigo-400 badge-pulse' : 'bg-emerald-600/20 text-emerald-400'}">
        ${i.status === 'active' ? 'Active' : 'Returned'}
      </span>
    </div>
  `).join('');
}

// ============================================================
// CHARTS (with Chart.js animations)
// ============================================================
function initCharts(avail, issued) {
  const barCtx = document.getElementById('barChart').getContext('2d');
  const pieCtx = document.getElementById('pieChart').getContext('2d');

  if (barChartInst) barChartInst.destroy();
  if (pieChartInst) pieChartInst.destroy();

  const months = ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
  const data = [12, 19, 15, 22, 18, 28, 24, 30, 26, 20, 35, 32];

  // Bar chart — animated bars rising one-by-one (delayBetweenPoints)
  barChartInst = new Chart(barCtx, {
    type: 'bar',
    data: {
      labels: months,
      datasets: [{
        label: 'Books Issued',
        data,
        backgroundColor: (ctx) => {
          // gradient fill per bar
          const grad = ctx.chart.ctx.createLinearGradient(0, 0, 0, 280);
          grad.addColorStop(0, 'rgba(99,102,241,0.85)');
          grad.addColorStop(1, 'rgba(99,102,241,0.25)');
          return grad;
        },
        borderColor: '#6366f1',
        borderWidth: 1,
        borderRadius: 7,
        borderSkipped: false,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 900,
        easing: 'easeOutQuart',
        delay: (ctx) => ctx.dataIndex * 55, // stagger each bar
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#1e293b',
          borderColor: '#334155',
          borderWidth: 1,
          titleColor: '#f8fafc',
          bodyColor: '#94a3b8',
          padding: 10,
          callbacks: {
            label: ctx => ` ${ctx.parsed.y} books issued`,
          },
        },
      },
      scales: {
        x: {
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: { color: '#94a3b8', font: { size: 11 } },
        },
        y: {
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: { color: '#94a3b8', font: { size: 11 } },
          beginAtZero: true,
        },
      },
    },
  });

  // Doughnut chart — rotates in on load
  pieChartInst = new Chart(pieCtx, {
    type: 'doughnut',
    data: {
      labels: ['Available', 'Issued'],
      datasets: [{
        data: [avail || 1, issued || 0],
        backgroundColor: ['rgba(52,211,153,0.85)', 'rgba(99,102,241,0.85)'],
        borderColor: ['#10b981', '#6366f1'],
        borderWidth: 2,
        hoverOffset: 8,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        animateRotate: true,
        animateScale: true,
        duration: 900,
        easing: 'easeOutBack',
      },
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: '#94a3b8',
            font: { size: 12 },
            padding: 14,
            usePointStyle: true,
            pointStyleWidth: 10,
          },
        },
        tooltip: {
          backgroundColor: '#1e293b',
          borderColor: '#334155',
          borderWidth: 1,
          titleColor: '#f8fafc',
          bodyColor: '#94a3b8',
          padding: 10,
        },
      },
      cutout: '68%',
    },
  });
}

// ============================================================
// BOOKS
// ============================================================
function addBook(e) {
  e.preventDefault();
  const btn = document.getElementById('addBookBtn');
  btn.classList.add('btn-loading');

  setTimeout(() => {
    books.push({
      id: bookIdCounter++,
      title: document.getElementById('bTitle').value.trim(),
      author: document.getElementById('bAuthor').value.trim(),
      isbn: document.getElementById('bIsbn').value.trim(),
      genre: document.getElementById('bGenre').value,
      copies: parseInt(document.getElementById('bCopies').value),
      available: parseInt(document.getElementById('bCopies').value),
    });
    saveData();
    document.getElementById('bookForm').reset();
    btn.classList.remove('btn-loading');
    renderBooks();
    showToast('Book added successfully!', 'success');
  }, 700);
}

function renderBooks() {
  const q = (document.getElementById('bookSearch')?.value || '').toLowerCase();
  const filtered = books.filter(b =>
    b.title.toLowerCase().includes(q) ||
    b.author.toLowerCase().includes(q) ||
    b.genre.toLowerCase().includes(q));

  const tbody = document.getElementById('bookTableBody');
  const empty = document.getElementById('bookEmptyState');

  if (!filtered.length) {
    tbody.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');
  tbody.innerHTML = filtered.map(b => `
    <tr class="hover:bg-slate-700/30 transition-colors">
      <td class="px-4 py-3 font-medium text-white">${b.title}</td>
      <td class="px-4 py-3 text-slate-400">${b.author}</td>
      <td class="px-4 py-3"><span class="badge bg-slate-700 text-slate-300">${b.genre}</span></td>
      <td class="px-4 py-3 text-center text-slate-300">${b.copies}</td>
      <td class="px-4 py-3 text-center">
        <span class="badge ${b.available > 0 ? 'bg-emerald-600/20 text-emerald-400' : 'bg-red-600/20 text-red-400'}">${b.available}</span>
      </td>
      <td class="px-4 py-3 text-center space-x-2">
        <button onclick="editBook(${b.id})" class="text-indigo-400 hover:text-indigo-300 text-xs font-medium hover:underline">Edit</button>
        <button onclick="deleteBook(${b.id})" class="text-red-400 hover:text-red-300 text-xs font-medium hover:underline">Delete</button>
      </td>
    </tr>`).join('');
}

function editBook(id) { showToast('Edit mode — coming soon!', 'info'); }
function deleteBook(id) {
  books = books.filter(b => b.id !== id);
  saveData();
  renderBooks();
  showToast('Book deleted.', 'error');
}

// ============================================================
// STUDENTS
// ============================================================
function addStudent(e) {
  e.preventDefault();
  students.push({
    id: studentIdCounter++,
    name: document.getElementById('sName').value.trim(),
    roll: document.getElementById('sRoll').value.trim(),
    email: document.getElementById('sEmail').value.trim(),
    dept: document.getElementById('sDept').value,
  });
  saveData();
  document.getElementById('studentForm').reset();
  renderStudents();
  showToast('Student registered!', 'success');
}

function renderStudents() {
  const tbody = document.getElementById('studentTableBody');
  document.getElementById('studentCount').textContent = students.length + ' students';

  tbody.innerHTML = students.map(s => `
    <tr class="hover:bg-slate-700/30 transition-colors">
      <td class="px-4 py-3 font-medium text-white">${s.name}</td>
      <td class="px-4 py-3 text-slate-400">${s.roll}</td>
      <td class="px-4 py-3 text-slate-400">${s.email}</td>
      <td class="px-4 py-3"><span class="badge bg-slate-700 text-slate-300">${s.dept}</span></td>
      <td class="px-4 py-3 text-center">
        <button onclick="deleteStudent(${s.id})" class="text-red-400 hover:text-red-300 text-xs font-medium hover:underline">Remove</button>
      </td>
    </tr>`).join('')
    || '<tr><td colspan="5" class="px-4 py-8 text-center text-slate-500">No students yet.</td></tr>';
}

function deleteStudent(id) {
  students = students.filter(s => s.id !== id);
  saveData();
  renderStudents();
  showToast('Student removed.', 'error');
}

// ============================================================
// FACULTY
// ============================================================
function addFaculty(e) {
  e.preventDefault();
  faculty.push({
    id: facultyIdCounter++,
    name: document.getElementById('fName').value.trim(),
    empId: document.getElementById('fEmpId').value.trim(),
    email: document.getElementById('fEmail').value.trim(),
    dept: document.getElementById('fDept').value,
  });
  saveData();
  document.getElementById('facultyForm').reset();
  renderFaculty();
  showToast('Faculty member added!', 'success');
}

function renderFaculty() {
  const tbody = document.getElementById('facultyTableBody');
  document.getElementById('facultyCount').textContent = faculty.length + ' members';

  tbody.innerHTML = faculty.map(f => `
    <tr class="hover:bg-slate-700/30 transition-colors">
      <td class="px-4 py-3 font-medium text-white">${f.name}</td>
      <td class="px-4 py-3 text-slate-400">${f.empId}</td>
      <td class="px-4 py-3 text-slate-400">${f.email}</td>
      <td class="px-4 py-3"><span class="badge bg-slate-700 text-slate-300">${f.dept}</span></td>
      <td class="px-4 py-3 text-center">
        <button onclick="deleteFaculty(${f.id})" class="text-red-400 hover:text-red-300 text-xs font-medium hover:underline">Remove</button>
      </td>
    </tr>`).join('')
    || '<tr><td colspan="5" class="px-4 py-8 text-center text-slate-500">No faculty yet.</td></tr>';
}

function deleteFaculty(id) {
  faculty = faculty.filter(f => f.id !== id);
  saveData();
  renderFaculty();
  showToast('Faculty removed.', 'error');
}

// ============================================================
// ISSUE BOOK
// ============================================================
function populateIssueDropdowns() {
  const bookSel = document.getElementById('issueBook');
  const avail = books.filter(b => b.available > 0);
  bookSel.innerHTML = '<option value="">-- Choose a book --</option>' +
    avail.map(b => `<option value="${b.id}">${b.title} (${b.available} avail.)</option>`).join('');
  updateBorrowerOptions();
}

function updateBorrowerOptions() {
  const type = document.querySelector('input[name="borrowerType"]:checked')?.value || 'student';
  const sel = document.getElementById('issueBorrower');
  const list = type === 'student' ? students : faculty;
  const key = type === 'student' ? 'roll' : 'empId';

  sel.innerHTML = '<option value="">-- Choose borrower --</option>' +
    list.map(p => `<option value="${p.name}">${p.name} (${p[key]})</option>`).join('');
}

function issueBook(e) {
  e.preventDefault();
  const btn = document.getElementById('issueSubmitBtn');
  const spin = btn.querySelector('.btn-spin');
  const txt = btn.querySelector('.btn-text');
  spin.classList.remove('hidden');
  txt.classList.add('hidden');
  btn.disabled = true;

  setTimeout(() => {
    const bookId = parseInt(document.getElementById('issueBook').value);
    const borrower = document.getElementById('issueBorrower').value;
    const dueDate = document.getElementById('issueDue').value;
    const type = document.querySelector('input[name="borrowerType"]:checked').value;
    const book = books.find(b => b.id === bookId);

    if (!book || book.available <= 0) {
      showToast('Book not available!', 'error');
      spin.classList.add('hidden'); txt.classList.remove('hidden'); btn.disabled = false;
      return;
    }

    book.available--;
    const issueId = 'ISS-' + String(issueCounter++).padStart(3, '0');
    const today = new Date().toISOString().split('T')[0];

    issues.push({ id: issueId, bookId, bookTitle: book.title, borrower, borrowerType: type, issueDate: today, dueDate, status: 'active', finePaid: false });
    saveData();

    spin.classList.add('hidden'); txt.classList.remove('hidden'); btn.disabled = false;

    const alertEl = document.getElementById('issueAlert');
    document.getElementById('issueAlertText').textContent =
      `"${book.title}" issued to ${borrower}. ID: ${issueId}`;
    alertEl.classList.remove('hidden');
    alertEl.classList.add('alert-pop');

    document.getElementById('issueForm').reset();
    populateIssueDropdowns();
    refreshDashboard(); // Ensure dashboard stats update
    setTimeout(() => { alertEl.classList.add('hidden'); alertEl.classList.remove('alert-pop'); }, 5000);
  }, 800);
}

// ============================================================
// RETURN BOOK
// ============================================================
let currentReturnIssue = null;

function lookupIssue() {
  const id = document.getElementById('returnIssueId').value.trim().toUpperCase();
  const issue = issues.find(i => i.id === id && i.status === 'active');
  const details = document.getElementById('returnDetails');
  const success = document.getElementById('returnSuccessAlert');

  success.classList.add('hidden');
  document.getElementById('confirmReturnBtn').classList.remove('hidden');

  if (!issue) {
    details.classList.add('hidden');
    showToast('Issue ID not found or already returned.', 'error');
    return;
  }

  currentReturnIssue = issue;
  const { overdue, fine } = calcFine(issue);

  document.getElementById('retBook').textContent = issue.bookTitle;
  document.getElementById('retBorrower').textContent = issue.borrower;
  document.getElementById('retIssueDate').textContent = issue.issueDate;
  document.getElementById('retDue').textContent = issue.dueDate;
  document.getElementById('retOverdueDays').textContent = overdue > 0 ? overdue + ' days' : 'On time ✓';
  document.getElementById('retFine').textContent = '₹' + fine;

  details.classList.remove('hidden');
}

function confirmReturn() {
  if (!currentReturnIssue) return;
  const issue = issues.find(i => i.id === currentReturnIssue.id);
  issue.status = 'returned';
  issue.finePaid = true;
  const book = books.find(b => b.id === issue.bookId);
  if (book) book.available++;
  saveData();

  document.getElementById('returnSuccessAlert').classList.remove('hidden');
  document.getElementById('returnSuccessAlert').classList.add('alert-pop');
  document.getElementById('confirmReturnBtn').classList.add('hidden');
  currentReturnIssue = null;
  refreshDashboard(); // Ensure dashboard stats update
  showToast('Book returned successfully!', 'success');
}

// ============================================================
// ISSUE HISTORY
// ============================================================
function renderHistory() {
  const filter = document.getElementById('historyFilter').value;
  const filtered = issues.filter(i => filter === 'all' || i.status === filter);
  const tbody = document.getElementById('historyTableBody');

  tbody.innerHTML = filtered.map(i => `
    <tr class="hover:bg-slate-700/30 transition-colors">
      <td class="px-4 py-3 font-mono text-indigo-400 font-medium">${i.id}</td>
      <td class="px-4 py-3 font-medium text-white">${i.bookTitle}</td>
      <td class="px-4 py-3 text-slate-400">${i.borrower}</td>
      <td class="px-4 py-3 text-slate-400">${i.issueDate}</td>
      <td class="px-4 py-3 text-slate-400">${i.dueDate}</td>
      <td class="px-4 py-3">
        <span class="badge ${i.status === 'active' ? 'bg-amber-600/20 text-amber-400 badge-pulse' : 'bg-emerald-600/20 text-emerald-400'}">
          ${i.status === 'active' ? 'Active' : 'Returned'}
        </span>
      </td>
    </tr>`).join('')
    || '<tr><td colspan="6" class="px-4 py-8 text-center text-slate-500">No records found.</td></tr>';
}

// ============================================================
// FINES
// ============================================================
function calcFine(issue) {
  const today = new Date();
  const due = new Date(issue.dueDate);
  const diff = Math.floor((today - due) / (1000 * 60 * 60 * 24));
  const overdue = Math.max(0, diff);
  return { overdue, fine: overdue * FINE_PER_DAY };
}

function renderFines() {
  const filter = document.getElementById('fineFilter').value;
  const today = new Date();

  const overduePending = issues.filter(i => i.status === 'active' && new Date(i.dueDate) < today);
  const returned = issues.filter(i => i.status === 'returned' && i.finePaid);

  let pendingTotal = 0, collectedTotal = 0;
  overduePending.forEach(i => { pendingTotal += calcFine(i).fine; });
  returned.forEach(i => { collectedTotal += calcFine(i).fine; });

  // Animate fine stats
  animateCounter(document.getElementById('fStatOverdue'), overduePending.length, 600);
  document.getElementById('fStatCollected').textContent = '₹' + collectedTotal;
  document.getElementById('fStatPending').textContent = '₹' + pendingTotal;

  const rows = issues.filter(i => {
    const { overdue } = calcFine(i);
    if (i.status === 'active' && overdue === 0) return false;
    if (filter === 'paid') return i.finePaid;
    if (filter === 'unpaid') return !i.finePaid && i.status === 'active';
    return overdue > 0 || i.finePaid;
  });

  const tbody = document.getElementById('fineTableBody');
  tbody.innerHTML = rows.map(i => {
    const { overdue, fine } = calcFine(i);
    const isOverdue = i.status === 'active' && overdue > 0;
    return `
      <tr class="${isOverdue ? 'overdue-row' : ''} hover:bg-slate-700/30 transition-colors">
        <td class="px-4 py-3 font-mono ${isOverdue ? 'text-red-400' : 'text-indigo-400'} font-medium">${i.id}</td>
        <td class="px-4 py-3 font-medium text-white">${i.bookTitle}</td>
        <td class="px-4 py-3 text-slate-400">${i.borrower}</td>
        <td class="px-4 py-3 ${isOverdue ? 'text-red-400 font-bold' : 'text-slate-400'}">${overdue > 0 ? overdue + ' days' : 'On time'}</td>
        <td class="px-4 py-3 font-bold ${fine > 0 ? 'text-amber-400' : 'text-slate-500'}">₹${fine}</td>
        <td class="px-4 py-3">
          <span class="badge ${i.finePaid ? 'bg-emerald-600/20 text-emerald-400' : 'bg-red-600/20 text-red-400'}">
            ${i.finePaid ? 'Paid' : 'Unpaid'}
          </span>
        </td>
      </tr>`;
  }).join('') || '<tr><td colspan="6" class="px-4 py-8 text-center text-slate-500">No fine records.</td></tr>';
}

// ============================================================
// TOAST NOTIFICATION (animated)
// ============================================================
function showToast(msg, type = 'success') {
  const palette = {
    success: { bg: '#059669', icon: '✓' },
    error: { bg: '#dc2626', icon: '✕' },
    info: { bg: '#4f46e5', icon: 'ℹ' },
  };
  const { bg, icon } = palette[type] || palette.success;

  const toast = document.createElement('div');
  toast.className = 'toast-enter fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl text-white text-sm font-medium shadow-2xl';
  toast.style.cssText = `background:${bg};min-width:220px;`;
  toast.innerHTML = `
    <span class="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold flex-shrink-0">${icon}</span>
    <span>${msg}</span>`;

  document.body.appendChild(toast);

  // Fade out after 3s
  setTimeout(() => {
    toast.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(12px)';
    setTimeout(() => toast.remove(), 320);
  }, 3000);
}

// ============================================================
// INITIALISE
// ============================================================
(function init() {
  // Set date in header
  const now = new Date();
  document.getElementById('pageDate').textContent =
    now.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  // Set minimum due date to today on Issue form
  const ISOtoday = now.toISOString().split('T')[0];
  const dueInput = document.getElementById('issueDue');
  if (dueInput) dueInput.min = ISOtoday;

  // Activate dashboard nav
  const nav = document.getElementById('nav-dashboard');
  if (nav) { nav.classList.add('bg-indigo-600', 'text-white', 'active-nav'); nav.classList.remove('text-slate-300'); }

  // Boot dashboard
  refreshDashboard();
})();
