/**
 * dashboard.js
 * Core logic for rendering UI, handling forms, and connecting to API.
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- State Management ---
    let studentsData = [];
    let isEditing = false;
    let currentDeleteId = null;

    // --- DOM Elements ---
    const tableBody = document.getElementById('studentsTableBody');
    const tableLoader = document.getElementById('tableLoader');
    const emptyState = document.getElementById('emptyState');
    
    // Stats
    const totalStudentsEl = document.getElementById('total-students');
    const activeStudentsEl = document.getElementById('active-students');
    const totalDomainsEl = document.getElementById('total-domains');
    const recentStudentsEl = document.getElementById('recent-students');

    // Filters
    const searchInput = document.getElementById('searchInput');
    const domainFilter = document.getElementById('domainFilter');
    const statusFilter = document.getElementById('statusFilter');
    const resetFiltersBtn = document.getElementById('resetFilters');

    // Modals & Forms
    const studentModalEl = document.getElementById('studentModal');
    const studentModal = new bootstrap.Modal(studentModalEl);
    const deleteModalEl = document.getElementById('deleteModal');
    const deleteModal = new bootstrap.Modal(deleteModalEl);
    
    const studentForm = document.getElementById('studentForm');
    const saveStudentBtn = document.getElementById('saveStudentBtn');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    const saveLoader = document.getElementById('saveLoader');
    const modalTitle = document.getElementById('studentModalLabel');

    // --- Initialization ---
    fetchAndRenderStudents();

    // --- Event Listeners ---
    
    // Search & Filters (Debounced Search)
    let searchTimeout;
    searchInput.addEventListener('input', () => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(fetchAndRenderStudents, 500);
    });
    domainFilter.addEventListener('change', fetchAndRenderStudents);
    statusFilter.addEventListener('change', fetchAndRenderStudents);
    
    resetFiltersBtn.addEventListener('click', () => {
        searchInput.value = '';
        domainFilter.value = '';
        statusFilter.value = '';
        fetchAndRenderStudents();
    });

    // Modal Reset on hidden
    studentModalEl.addEventListener('hidden.bs.toast', () => {
        // Just in case, clean form
    });
    
    document.getElementById('addBtn').addEventListener('click', () => {
        isEditing = false;
        document.getElementById('studentId').value = '';
        studentForm.reset();
        modalTitle.textContent = 'Add New Student';
    });

    // Save Student
    saveStudentBtn.addEventListener('click', handleSaveStudent);

    // Confirm Delete
    confirmDeleteBtn.addEventListener('click', handleConfirmDelete);


    // --- Core Functions ---

    /**
     * Fetch students from API and render table
     */
    async function fetchAndRenderStudents() {
        showLoader(true);
        try {
            const params = {
                search: searchInput.value.trim(),
                domain: domainFilter.value,
                status: statusFilter.value
            };
            
            const response = await StudentAPI.getAll(params);
            studentsData = response.data;
            
            renderTable(studentsData);
            updateDashboardStats(studentsData);
            
        } catch (error) {
            ToastService.show(error.message, 'error');
            studentsData = [];
            renderTable([]);
        } finally {
            showLoader(false);
        }
    }

    /**
     * Render the students table
     */
    function renderTable(data) {
        tableBody.innerHTML = '';
        
        if (data.length === 0) {
            emptyState.classList.remove('d-none');
            return;
        }
        
        emptyState.classList.add('d-none');
        
        data.forEach(student => {
            // Format skills
            const skillsHtml = student.skills && student.skills.length > 0 
                ? student.skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('')
                : '<span class="text-muted small">No skills listed</span>';

            // Format Status Badge
            let statusBadge = '';
            if (student.status === 'Active') statusBadge = '<span class="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25">Active</span>';
            else if (student.status === 'Inactive') statusBadge = '<span class="badge bg-secondary bg-opacity-10 text-secondary border border-secondary border-opacity-25">Inactive</span>';
            else statusBadge = '<span class="badge bg-info bg-opacity-10 text-info border border-info border-opacity-25">Graduated</span>';

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <div class="d-flex align-items-center">
                        <div class="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold me-3" style="width: 40px; height: 40px;">
                            ${student.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <div class="fw-bold text-dark">${student.fullName}</div>
                            <div class="text-muted small text-truncate" style="max-width: 150px;">ID: ${student.id.substring(0,8)}...</div>
                        </div>
                    </div>
                </td>
                <td>
                    <div class="mb-1"><i class="bi bi-envelope text-muted me-2"></i>${student.email}</div>
                    <div class="small text-muted"><i class="bi bi-telephone text-muted me-2"></i>${student.phoneNumber}</div>
                </td>
                <td>
                    <div class="fw-semibold">${student.collegeName || '-'}</div>
                    <div class="small text-muted">${student.branch || '-'} • ${student.yearOfStudy || '-'}</div>
                </td>
                <td>
                    <div class="fw-semibold text-primary mb-1">${student.domain}</div>
                    <div>${skillsHtml}</div>
                </td>
                <td>${statusBadge}</td>
                <td>
                    <div class="d-flex gap-2">
                        <button class="btn btn-sm btn-outline-primary edit-btn" data-id="${student.id}" title="Edit">
                            <i class="bi bi-pencil-square"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger delete-btn" data-id="${student.id}" title="Delete">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            tableBody.appendChild(tr);
        });

        // Attach event listeners to dynamic buttons
        attachRowActionListeners();
    }

    /**
     * Attach listeners for dynamically rendered Edit/Delete buttons
     */
    function attachRowActionListeners() {
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                await openEditModal(id);
            });
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                currentDeleteId = e.currentTarget.getAttribute('data-id');
                deleteModal.show();
            });
        });
    }

    /**
     * Open Modal for Editing and populate fields
     */
    async function openEditModal(id) {
        try {
            const response = await StudentAPI.getById(id);
            const student = response.data;
            
            isEditing = true;
            modalTitle.textContent = 'Edit Student';
            
            // Populate form
            document.getElementById('studentId').value = student.id;
            document.getElementById('fullName').value = student.fullName;
            document.getElementById('email').value = student.email;
            document.getElementById('phoneNumber').value = student.phoneNumber;
            document.getElementById('collegeName').value = student.collegeName || '';
            document.getElementById('branch').value = student.branch || '';
            document.getElementById('yearOfStudy').value = student.yearOfStudy || '';
            document.getElementById('domain').value = student.domain || '';
            document.getElementById('status').value = student.status || 'Active';
            document.getElementById('skills').value = (student.skills && Array.isArray(student.skills)) ? student.skills.join(', ') : '';
            
            studentModal.show();
        } catch (error) {
            ToastService.show('Failed to fetch student details: ' + error.message, 'error');
        }
    }

    /**
     * Handle Form Submission (Create or Update)
     */
    async function handleSaveStudent() {
        if (!studentForm.checkValidity()) {
            studentForm.reportValidity();
            return;
        }

        const id = document.getElementById('studentId').value;
        const studentData = {
            fullName: document.getElementById('fullName').value,
            email: document.getElementById('email').value,
            phoneNumber: document.getElementById('phoneNumber').value,
            collegeName: document.getElementById('collegeName').value,
            branch: document.getElementById('branch').value,
            yearOfStudy: document.getElementById('yearOfStudy').value,
            domain: document.getElementById('domain').value,
            status: document.getElementById('status').value,
            skills: document.getElementById('skills').value
        };

        setSavingState(true);

        try {
            if (isEditing && id) {
                await StudentAPI.update(id, studentData);
                ToastService.show('Student updated successfully!');
            } else {
                await StudentAPI.create(studentData);
                ToastService.show('Student added successfully!');
            }
            
            studentModal.hide();
            fetchAndRenderStudents(); // Refresh data
            
        } catch (error) {
            ToastService.show(error.message, 'error');
        } finally {
            setSavingState(false);
        }
    }

    /**
     * Handle Deletion Confirmation
     */
    async function handleConfirmDelete() {
        if (!currentDeleteId) return;

        try {
            confirmDeleteBtn.disabled = true;
            confirmDeleteBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Deleting...';
            
            await StudentAPI.delete(currentDeleteId);
            ToastService.show('Student deleted successfully!');
            deleteModal.hide();
            fetchAndRenderStudents(); // Refresh data
            
        } catch (error) {
            ToastService.show('Failed to delete student: ' + error.message, 'error');
        } finally {
            confirmDeleteBtn.disabled = false;
            confirmDeleteBtn.innerHTML = 'Delete';
            currentDeleteId = null;
        }
    }

    /**
     * Update Dashboard Statistics dynamically
     */
    function updateDashboardStats(data) {
        totalStudentsEl.textContent = data.length;
        
        const activeCount = data.filter(s => s.status === 'Active').length;
        activeStudentsEl.textContent = activeCount;
        
        const uniqueDomains = new Set(data.map(s => s.domain).filter(Boolean));
        totalDomainsEl.textContent = uniqueDomains.size;
        
        // Calculate recent (last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const recentCount = data.filter(s => new Date(s.registrationDate) >= sevenDaysAgo).length;
        recentStudentsEl.textContent = recentCount;
    }

    // --- UI Helpers ---

    function showLoader(show) {
        if (show) {
            tableBody.innerHTML = '';
            tableLoader.classList.remove('d-none');
            emptyState.classList.add('d-none');
        } else {
            tableLoader.classList.add('d-none');
        }
    }

    function setSavingState(isSaving) {
        saveStudentBtn.disabled = isSaving;
        if (isSaving) {
            saveLoader.classList.remove('d-none');
        } else {
            saveLoader.classList.add('d-none');
        }
    }

});
