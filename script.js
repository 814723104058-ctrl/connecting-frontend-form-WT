/**
 * Frontend-Backend API Demo
 * Comprehensive demonstration of connecting frontend forms with backend API using Fetch
 */

class ApiDemo {
    constructor() {
        this.apiBaseUrl = window.location.origin + '/api';
        this.currentUserId = null;
        this.currentPage = 1;
        this.usersPerPage = 10;
        this.totalUsers = 0;
        this.users = [];
        
        this.init();
    }

    init() {
        this.setupElements();
        this.setupEventListeners();
        this.setupFormValidation();
        this.loadUsers();
    }

    setupElements() {
        // Form elements
        this.elements = {
            // Navigation
            navBtns: document.querySelectorAll('.nav-btn'),
            tabContents: document.querySelectorAll('.tab-content'),
            
            // Form
            userForm: document.getElementById('userForm'),
            submitBtn: document.getElementById('submitBtn'),
            resetBtn: document.getElementById('resetBtn'),
            fillSampleBtn: document.getElementById('fillSampleBtn'),
            formInputs: document.querySelectorAll('.form-input, .form-textarea'),
            
            // Users tab
            searchInput: document.getElementById('searchInput'),
            searchBtn: document.getElementById('searchBtn'),
            sortSelect: document.getElementById('sortSelect'),
            refreshBtn: document.getElementById('refreshBtn'),
            usersContainer: document.getElementById('usersContainer'),
            usersGrid: document.getElementById('usersGrid'),
            usersLoading: document.getElementById('usersLoading'),
            usersEmpty: document.getElementById('usersEmpty'),
            pagination: document.getElementById('pagination'),
            
            // API tab
            apiMethod: document.getElementById('apiMethod'),
            apiEndpoint: document.getElementById('apiEndpoint'),
            apiParams: document.getElementById('apiParams'),
            sendApiBtn: document.getElementById('sendApiBtn'),
            clearApiBtn: document.getElementById('clearApiBtn'),
            responseStatus: document.getElementById('responseStatus'),
            responseTime: document.getElementById('responseTime'),
            responseBody: document.getElementById('responseBody'),
            
            // Modal
            userModal: document.getElementById('userModal'),
            modalTitle: document.getElementById('modalTitle'),
            modalBody: document.getElementById('modalBody'),
            modalClose: document.getElementById('modalClose'),
            editUserBtn: document.getElementById('editUserBtn'),
            deleteUserBtn: document.getElementById('deleteUserBtn'),
            closeModalBtn: document.getElementById('closeModalBtn'),
            
            // Toast
            toast: document.getElementById('toast'),
            toastMessage: document.getElementById('toastMessage'),
            toastClose: document.getElementById('toastClose'),
            toastIcon: document.getElementById('toastIcon'),
            
            // Character counter
            bio: document.getElementById('bio'),
            bioCount: document.getElementById('bio-count')
        };
    }

    setupEventListeners() {
        // Navigation
        this.elements.navBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tabName = e.currentTarget.dataset.tab;
                this.switchTab(tabName);
            });
        });

        // Form events
        this.elements.userForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitForm();
        });

        this.elements.resetBtn.addEventListener('click', () => {
            this.resetForm();
        });

        this.elements.fillSampleBtn.addEventListener('click', () => {
            this.fillSampleData();
        });

        // Character counter
        this.elements.bio.addEventListener('input', () => {
            this.updateCharCounter();
        });

        // Users tab events
        this.elements.searchBtn.addEventListener('click', () => {
            this.searchUsers();
        });

        this.elements.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchUsers();
            }
        });

        this.elements.sortSelect.addEventListener('change', () => {
            this.loadUsers();
        });

        this.elements.refreshBtn.addEventListener('click', () => {
            this.loadUsers();
        });

        // API tab events
        this.elements.sendApiBtn.addEventListener('click', () => {
            this.sendApiRequest();
        });

        this.elements.clearApiBtn.addEventListener('click', () => {
            this.clearApiResponse();
        });

        // Modal events
        this.elements.modalClose.addEventListener('click', () => {
            this.closeModal();
        });

        this.elements.closeModalBtn.addEventListener('click', () => {
            this.closeModal();
        });

        this.elements.editUserBtn.addEventListener('click', () => {
            this.editCurrentUser();
        });

        this.elements.deleteUserBtn.addEventListener('click', () => {
            this.deleteCurrentUser();
        });

        // Toast close
        this.elements.toastClose.addEventListener('click', () => {
            this.hideToast();
        });

        // Close modal on background click
        this.elements.userModal.addEventListener('click', (e) => {
            if (e.target === this.elements.userModal) {
                this.closeModal();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (this.elements.userModal.style.display === 'block') {
                    this.closeModal();
                }
            }
        });
    }

    setupFormValidation() {
        // Real-time validation
        this.elements.formInputs.forEach(input => {
            input.addEventListener('blur', () => {
                this.validateField(input);
            });

            input.addEventListener('input', () => {
                if (input.classList.contains('error')) {
                    this.validateField(input);
                }
            });
        });
    }

    validateField(field) {
        const fieldName = field.name;
        const value = field.value.trim();
        const errorElement = document.getElementById(`${fieldName}-error`);
        
        let isValid = true;
        let errorMessage = '';

        // Remove previous error state
        field.classList.remove('error');
        if (errorElement) {
            errorElement.textContent = '';
        }

        // Validation rules
        switch (fieldName) {
            case 'name':
                if (!value) {
                    errorMessage = 'Name is required';
                    isValid = false;
                } else if (value.length < 2) {
                    errorMessage = 'Name must be at least 2 characters';
                    isValid = false;
                } else if (value.length > 100) {
                    errorMessage = 'Name must not exceed 100 characters';
                    isValid = false;
                }
                break;

            case 'email':
                if (!value) {
                    errorMessage = 'Email is required';
                    isValid = false;
                } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                    errorMessage = 'Please provide a valid email address';
                    isValid = false;
                }
                break;

            case 'age':
                if (!value) {
                    errorMessage = 'Age is required';
                    isValid = false;
                } else if (isNaN(value) || value < 1 || value > 120) {
                    errorMessage = 'Age must be between 1 and 120';
                    isValid = false;
                }
                break;

            case 'phone':
                if (value && !/^[+]?[\d\s()-]+$/.test(value)) {
                    errorMessage = 'Please provide a valid phone number';
                    isValid = false;
                }
                break;

            case 'street':
                if (!value) {
                    errorMessage = 'Street address is required';
                    isValid = false;
                } else if (value.length < 5) {
                    errorMessage = 'Street address must be at least 5 characters';
                    isValid = false;
                }
                break;

            case 'city':
                if (!value) {
                    errorMessage = 'City is required';
                    isValid = false;
                } else if (value.length < 2) {
                    errorMessage = 'City must be at least 2 characters';
                    isValid = false;
                }
                break;

            case 'state':
                if (!value) {
                    errorMessage = 'State is required';
                    isValid = false;
                } else if (value.length < 2) {
                    errorMessage = 'State must be at least 2 characters';
                    isValid = false;
                }
                break;

            case 'zipCode':
                if (!value) {
                    errorMessage = 'ZIP code is required';
                    isValid = false;
                } else if (!/^\d{5}(-\d{4})?$/.test(value)) {
                    errorMessage = 'ZIP code must be valid (12345 or 12345-6789)';
                    isValid = false;
                }
                break;

            case 'experience':
                if (value && (isNaN(value) || value < 0 || value > 50)) {
                    errorMessage = 'Experience must be between 0 and 50 years';
                    isValid = false;
                }
                break;

            case 'bio':
                if (value.length > 500) {
                    errorMessage = 'Bio must not exceed 500 characters';
                    isValid = false;
                }
                break;
        }

        if (!isValid) {
            field.classList.add('error');
            if (errorElement) {
                errorElement.textContent = errorMessage;
            }
        }

        return isValid;
    }

    validateForm() {
        let isValid = true;
        const requiredFields = ['name', 'email', 'age', 'street', 'city', 'state', 'zipCode'];
        
        requiredFields.forEach(fieldName => {
            const field = document.querySelector(`[name="${fieldName}"]`);
            if (field && !this.validateField(field)) {
                isValid = false;
            }
        });

        // Validate optional fields
        const optionalFields = ['phone', 'experience', 'bio'];
        optionalFields.forEach(fieldName => {
            const field = document.querySelector(`[name="${fieldName}"]`);
            if (field && field.value.trim()) {
                if (!this.validateField(field)) {
                    isValid = false;
                }
            }
        });

        return isValid;
    }

    async submitForm() {
        if (!this.validateForm()) {
            this.showToast('Please fix the errors in the form', 'error');
            return;
        }

        this.setLoadingState(true);

        try {
            const formData = this.getFormData();
            const response = await fetch(`${this.apiBaseUrl}/users`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (response.ok) {
                this.showToast('User created successfully!', 'success');
                this.resetForm();
                this.loadUsers(); // Refresh users list
                this.switchTab('users'); // Switch to users tab
            } else {
                this.showToast(result.message || 'Failed to create user', 'error');
            }
        } catch (error) {
            console.error('Error submitting form:', error);
            this.showToast('Network error. Please try again.', 'error');
        } finally {
            this.setLoadingState(false);
        }
    }

    getFormData() {
        const formData = {
            name: document.getElementById('name').value.trim(),
            email: document.getElementById('email').value.trim(),
            age: parseInt(document.getElementById('age').value),
            phone: document.getElementById('phone').value.trim() || null,
            address: {
                street: document.getElementById('street').value.trim(),
                city: document.getElementById('city').value.trim(),
                state: document.getElementById('state').value.trim(),
                zipCode: document.getElementById('zipCode').value.trim()
            },
            experience: document.getElementById('experience').value ? 
                parseInt(document.getElementById('experience').value) : null,
            bio: document.getElementById('bio').value.trim() || null
        };

        // Handle skills
        const skillsInput = document.getElementById('skills').value.trim();
        if (skillsInput) {
            formData.skills = skillsInput.split(',').map(skill => skill.trim()).filter(skill => skill);
        }

        return formData;
    }

    resetForm() {
        this.elements.userForm.reset();
        this.elements.formInputs.forEach(input => {
            input.classList.remove('error');
            const errorElement = document.getElementById(`${input.name}-error`);
            if (errorElement) {
                errorElement.textContent = '';
            }
        });
        this.updateCharCounter();
    }

    fillSampleData() {
        const sampleData = {
            name: 'John Doe',
            email: 'john.doe@example.com',
            age: 30,
            phone: '+1 (555) 123-4567',
            street: '123 Main Street',
            city: 'New York',
            state: 'NY',
            zipCode: '10001',
            skills: 'JavaScript, React, Node.js, CSS',
            experience: 5,
            bio: 'Passionate software developer with expertise in modern web technologies. Love building user-friendly applications and solving complex problems.'
        };

        Object.keys(sampleData).forEach(key => {
            const field = document.getElementById(key);
            if (field) {
                field.value = sampleData[key];
                // Trigger input event for validation
                field.dispatchEvent(new Event('input'));
            }
        });

        this.updateCharCounter();
        this.showToast('Sample data filled successfully', 'success');
    }

    updateCharCounter() {
        const bio = this.elements.bio.value;
        const count = bio.length;
        this.elements.bioCount.textContent = count;
        
        if (count > 500) {
            this.elements.bioCount.style.color = '#dc3545';
        } else if (count > 400) {
            this.elements.bioCount.style.color = '#ffc107';
        } else {
            this.elements.bioCount.style.color = '#6c757d';
        }
    }

    switchTab(tabName) {
        // Update navigation buttons
        this.elements.navBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabName);
        });

        // Update tab content
        this.elements.tabContents.forEach(content => {
            content.classList.toggle('active', content.id === `${tabName}-tab`);
        });

        // Load data for specific tabs
        if (tabName === 'users') {
            this.loadUsers();
        }
    }

    async loadUsers(page = 1, search = '') {
        this.showUsersLoading(true);

        try {
            const params = new URLSearchParams({
                page: page.toString(),
                limit: this.usersPerPage.toString(),
                search: search,
                sortBy: this.elements.sortSelect.value.split('-')[0],
                sortOrder: this.elements.sortSelect.value.split('-')[1]
            });

            const response = await fetch(`${this.apiBaseUrl}/users?${params}`);
            const result = await response.json();

            if (response.ok) {
                this.users = result.data.users;
                this.totalUsers = result.data.pagination.totalUsers;
                this.currentPage = page;
                this.renderUsers();
                this.renderPagination();
            } else {
                this.showToast(result.message || 'Failed to load users', 'error');
                this.showUsersEmpty();
            }
        } catch (error) {
            console.error('Error loading users:', error);
            this.showToast('Network error. Please try again.', 'error');
            this.showUsersEmpty();
        } finally {
            this.showUsersLoading(false);
        }
    }

    searchUsers() {
        const searchTerm = this.elements.searchInput.value.trim();
        this.loadUsers(1, searchTerm);
    }

    renderUsers() {
        if (this.users.length === 0) {
            this.showUsersEmpty();
            return;
        }

        this.elements.usersGrid.innerHTML = '';
        this.users.forEach(user => {
            const userCard = this.createUserCard(user);
            this.elements.usersGrid.appendChild(userCard);
        });

        this.elements.usersGrid.style.display = 'grid';
        this.elements.usersEmpty.style.display = 'none';
    }

    createUserCard(user) {
        const card = document.createElement('div');
        card.className = 'user-card';
        card.dataset.userId = user.id;

        const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase();
        const skillsHtml = user.skills ? 
            user.skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('') : '';

        card.innerHTML = `
            <div class="user-header">
                <div class="user-avatar">${initials}</div>
                <div class="user-info">
                    <h3>${user.name}</h3>
                    <p>${user.email}</p>
                </div>
            </div>
            <div class="user-details">
                <div class="user-detail">
                    <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                    Age: ${user.age}
                </div>
                ${user.phone ? `
                <div class="user-detail">
                    <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                    </svg>
                    ${user.phone}
                </div>
                ` : ''}
                ${user.address ? `
                <div class="user-detail">
                    <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                        <circle cx="12" cy="10" r="3"></circle>
                    </svg>
                    ${user.address.city}, ${user.address.state}
                </div>
                ` : ''}
                ${user.experience ? `
                <div class="user-detail">
                    <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
                        <path d="M2 17l10 5 10-5"></path>
                        <path d="M2 12l10 5 10-5"></path>
                    </svg>
                    ${user.experience} years experience
                </div>
                ` : ''}
            </div>
            ${skillsHtml ? `<div class="user-skills">${skillsHtml}</div>` : ''}
            <div class="user-actions">
                <button class="btn btn-primary" onclick="apiDemo.showUserDetails('${user.id}')">View</button>
                <button class="btn btn-outline" onclick="apiDemo.editUser('${user.id}')">Edit</button>
                <button class="btn btn-danger" onclick="apiDemo.deleteUser('${user.id}')">Delete</button>
            </div>
        `;

        return card;
    }

    showUsersLoading(show) {
        if (show) {
            this.elements.usersLoading.style.display = 'block';
            this.elements.usersGrid.style.display = 'none';
            this.elements.usersEmpty.style.display = 'none';
        } else {
            this.elements.usersLoading.style.display = 'none';
        }
    }

    showUsersEmpty() {
        this.elements.usersLoading.style.display = 'none';
        this.elements.usersGrid.style.display = 'none';
        this.elements.usersEmpty.style.display = 'block';
    }

    renderPagination() {
        const totalPages = Math.ceil(this.totalUsers / this.usersPerPage);
        
        if (totalPages <= 1) {
            this.elements.pagination.style.display = 'none';
            return;
        }

        this.elements.pagination.style.display = 'flex';
        this.elements.pagination.innerHTML = '';

        // Previous button
        const prevBtn = document.createElement('button');
        prevBtn.className = 'pagination-btn';
        prevBtn.textContent = 'Previous';
        prevBtn.disabled = this.currentPage === 1;
        prevBtn.addEventListener('click', () => {
            if (this.currentPage > 1) {
                this.loadUsers(this.currentPage - 1);
            }
        });
        this.elements.pagination.appendChild(prevBtn);

        // Page numbers
        const startPage = Math.max(1, this.currentPage - 2);
        const endPage = Math.min(totalPages, this.currentPage + 2);

        for (let i = startPage; i <= endPage; i++) {
            const pageBtn = document.createElement('button');
            pageBtn.className = 'pagination-btn';
            pageBtn.textContent = i;
            pageBtn.classList.toggle('active', i === this.currentPage);
            pageBtn.addEventListener('click', () => {
                this.loadUsers(i);
            });
            this.elements.pagination.appendChild(pageBtn);
        }

        // Next button
        const nextBtn = document.createElement('button');
        nextBtn.className = 'pagination-btn';
        nextBtn.textContent = 'Next';
        nextBtn.disabled = this.currentPage === totalPages;
        nextBtn.addEventListener('click', () => {
            if (this.currentPage < totalPages) {
                this.loadUsers(this.currentPage + 1);
            }
        });
        this.elements.pagination.appendChild(nextBtn);

        // Page info
        const pageInfo = document.createElement('div');
        pageInfo.className = 'pagination-info';
        pageInfo.textContent = `Page ${this.currentPage} of ${totalPages} (${this.totalUsers} users)`;
        this.elements.pagination.appendChild(pageInfo);
    }

    async showUserDetails(userId) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/users/${userId}`);
            const result = await response.json();

            if (response.ok) {
                this.currentUserId = userId;
                this.renderUserModal(result.data);
                this.openModal();
            } else {
                this.showToast(result.message || 'Failed to load user details', 'error');
            }
        } catch (error) {
            console.error('Error loading user details:', error);
            this.showToast('Network error. Please try again.', 'error');
        }
    }

    renderUserModal(user) {
        const skillsHtml = user.skills ? 
            user.skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('') : '';

        this.elements.modalTitle.textContent = user.name;
        this.elements.modalBody.innerHTML = `
            <div class="user-details">
                <div class="user-header">
                    <div class="user-avatar">${user.name.split(' ').map(n => n[0]).join('').toUpperCase()}</div>
                    <div class="user-info">
                        <h3>${user.name}</h3>
                        <p>${user.email}</p>
                    </div>
                </div>
                <div class="user-details-grid">
                    <div class="user-detail">
                        <strong>Age:</strong> ${user.age}
                    </div>
                    ${user.phone ? `
                    <div class="user-detail">
                        <strong>Phone:</strong> ${user.phone}
                    </div>
                    ` : ''}
                    ${user.address ? `
                    <div class="user-detail">
                        <strong>Address:</strong><br>
                        ${user.address.street}<br>
                        ${user.address.city}, ${user.address.state} ${user.address.zipCode}
                    </div>
                    ` : ''}
                    ${user.experience ? `
                    <div class="user-detail">
                        <strong>Experience:</strong> ${user.experience} years
                    </div>
                    ` : ''}
                    ${user.bio ? `
                    <div class="user-detail">
                        <strong>Bio:</strong><br>
                        ${user.bio}
                    </div>
                    ` : ''}
                </div>
                ${skillsHtml ? `
                <div class="user-skills">
                    <strong>Skills:</strong><br>
                    ${skillsHtml}
                </div>
                ` : ''}
                <div class="user-meta">
                    <small>
                        Created: ${new Date(user.createdAt).toLocaleString()}<br>
                        ${user.updatedAt !== user.createdAt ? `Updated: ${new Date(user.updatedAt).toLocaleString()}` : ''}
                    </small>
                </div>
            </div>
        `;
    }

    editUser(userId) {
        this.showUserDetails(userId);
        // After modal opens, switch to edit mode
        setTimeout(() => {
            this.editCurrentUser();
        }, 100);
    }

    editCurrentUser() {
        if (!this.currentUserId) return;

        // Get user data and populate form
        const user = this.users.find(u => u.id === this.currentUserId);
        if (!user) return;

        // Populate form fields
        document.getElementById('name').value = user.name;
        document.getElementById('email').value = user.email;
        document.getElementById('age').value = user.age;
        document.getElementById('phone').value = user.phone || '';
        
        if (user.address) {
            document.getElementById('street').value = user.address.street;
            document.getElementById('city').value = user.address.city;
            document.getElementById('state').value = user.address.state;
            document.getElementById('zipCode').value = user.address.zipCode;
        }
        
        document.getElementById('experience').value = user.experience || '';
        document.getElementById('skills').value = user.skills ? user.skills.join(', ') : '';
        document.getElementById('bio').value = user.bio || '';

        this.updateCharCounter();

        // Change submit button to update mode
        this.elements.submitBtn.innerHTML = `
            <span class="btn-text">Update User</span>
            <span class="btn-loader" style="display: none;">
                <svg class="spinner" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"></circle>
                    <path d="M12 2a10 10 0 0 1 0 20" fill="none" stroke="currentColor" stroke-width="2"></path>
                </svg>
            </span>
        `;

        // Store current user ID for update
        this.elements.userForm.dataset.editMode = 'true';
        this.elements.userForm.dataset.userId = this.currentUserId;

        // Switch to form tab
        this.closeModal();
        this.switchTab('form');

        this.showToast('Edit mode activated. Update the form and submit to save changes.', 'success');
    }

    async deleteCurrentUser() {
        if (!this.currentUserId) return;

        if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
            return;
        }

        try {
            const response = await fetch(`${this.apiBaseUrl}/users/${this.currentUserId}`, {
                method: 'DELETE'
            });

            const result = await response.json();

            if (response.ok) {
                this.showToast('User deleted successfully', 'success');
                this.closeModal();
                this.loadUsers(); // Refresh users list
            } else {
                this.showToast(result.message || 'Failed to delete user', 'error');
            }
        } catch (error) {
            console.error('Error deleting user:', error);
            this.showToast('Network error. Please try again.', 'error');
        }
    }

    async deleteUser(userId) {
        if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
            return;
        }

        try {
            const response = await fetch(`${this.apiBaseUrl}/users/${userId}`, {
                method: 'DELETE'
            });

            const result = await response.json();

            if (response.ok) {
                this.showToast('User deleted successfully', 'success');
                this.loadUsers(); // Refresh users list
            } else {
                this.showToast(result.message || 'Failed to delete user', 'error');
            }
        } catch (error) {
            console.error('Error deleting user:', error);
            this.showToast('Network error. Please try again.', 'error');
        }
    }

    async sendApiRequest() {
        const method = this.elements.apiMethod.value;
        const endpoint = this.elements.apiEndpoint.value;
        const paramsText = this.elements.apiParams.value.trim();

        let url = this.apiBaseUrl + endpoint;
        let options = {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            }
        };

        // Handle endpoint with ID placeholder
        if (endpoint.includes('{id}')) {
            const userId = prompt('Enter user ID:');
            if (!userId) return;
            url = url.replace('{id}', userId);
        }

        // Add body for POST/PUT requests
        if ((method === 'POST' || method === 'PUT') && paramsText) {
            try {
                options.body = paramsText;
            } catch (error) {
                this.showToast('Invalid JSON in parameters', 'error');
                return;
            }
        }

        const startTime = Date.now();
        this.setApiLoadingState(true);

        try {
            const response = await fetch(url, options);
            const endTime = Date.now();
            const responseTime = endTime - startTime;

            const result = await response.json();

            // Update response display
            this.elements.responseStatus.textContent = `${response.status} ${response.statusText}`;
            this.elements.responseStatus.className = `response-status ${response.ok ? 'success' : 'error'}`;
            this.elements.responseTime.textContent = `${responseTime}ms`;
            this.elements.responseBody.textContent = JSON.stringify(result, null, 2);

            if (response.ok) {
                this.showToast('Request successful', 'success');
            } else {
                this.showToast(result.message || 'Request failed', 'error');
            }
        } catch (error) {
            console.error('API request error:', error);
            const endTime = Date.now();
            const responseTime = endTime - startTime;

            this.elements.responseStatus.textContent = 'Network Error';
            this.elements.responseStatus.className = 'response-status error';
            this.elements.responseTime.textContent = `${responseTime}ms`;
            this.elements.responseBody.textContent = error.message;
            
            this.showToast('Network error. Please try again.', 'error');
        } finally {
            this.setApiLoadingState(false);
        }
    }

    clearApiResponse() {
        this.elements.responseStatus.textContent = '-';
        this.elements.responseStatus.className = 'response-status';
        this.elements.responseTime.textContent = '-';
        this.elements.responseBody.textContent = 'Response will appear here...';
        this.elements.apiParams.value = '';
    }

    setApiLoadingState(loading) {
        this.elements.sendApiBtn.disabled = loading;
        if (loading) {
            this.elements.sendApiBtn.innerHTML = `
                <svg class="spinner" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"></circle>
                    <path d="M12 2a10 10 0 0 1 0 20" fill="none" stroke="currentColor" stroke-width="2"></path>
                </svg>
                Sending...
            `;
        } else {
            this.elements.sendApiBtn.innerHTML = 'Send Request';
        }
    }

    setLoadingState(loading) {
        this.elements.submitBtn.disabled = loading;
        if (loading) {
            this.elements.submitBtn.querySelector('.btn-text').style.display = 'none';
            this.elements.submitBtn.querySelector('.btn-loader').style.display = 'inline-flex';
        } else {
            this.elements.submitBtn.querySelector('.btn-text').style.display = 'inline-flex';
            this.elements.submitBtn.querySelector('.btn-loader').style.display = 'none';
        }
    }

    openModal() {
        this.elements.userModal.style.display = 'block';
        setTimeout(() => {
            this.elements.userModal.classList.add('show');
        }, 10);
        document.body.style.overflow = 'hidden';
    }

    closeModal() {
        this.elements.userModal.classList.remove('show');
        setTimeout(() => {
            this.elements.userModal.style.display = 'none';
        }, 300);
        document.body.style.overflow = '';
        this.currentUserId = null;
    }

    showToast(message, type = 'success') {
        this.elements.toastMessage.textContent = message;
        this.elements.toast.style.display = 'block';
        
        // Update icon based on type
        if (type === 'error') {
            this.elements.toastIcon.innerHTML = `
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="15" y1="9" x2="9" y2="15"></line>
                    <line x1="9" y1="9" x2="15" y2="15"></line>
                </svg>
            `;
            this.elements.toastIcon.className = 'toast-icon error';
        } else {
            this.elements.toastIcon.innerHTML = `
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
            `;
            this.elements.toastIcon.className = 'toast-icon';
        }
        
        setTimeout(() => {
            this.elements.toast.classList.add('show');
        }, 10);

        // Auto hide after 5 seconds
        setTimeout(() => {
            this.hideToast();
        }, 5000);
    }

    hideToast() {
        this.elements.toast.classList.remove('show');
        setTimeout(() => {
            this.elements.toast.style.display = 'none';
        }, 300);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.apiDemo = new ApiDemo();
    
    // Handle form edit mode submission
    const userForm = document.getElementById('userForm');
    userForm.addEventListener('submit', async (e) => {
        if (userForm.dataset.editMode === 'true') {
            e.preventDefault();
            
            const userId = userForm.dataset.userId;
            
            if (!apiDemo.validateForm()) {
                apiDemo.showToast('Please fix the errors in the form', 'error');
                return;
            }

            apiDemo.setLoadingState(true);

            try {
                const formData = apiDemo.getFormData();
                const response = await fetch(`${apiDemo.apiBaseUrl}/users/${userId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(formData)
                });

                const result = await response.json();

                if (response.ok) {
                    apiDemo.showToast('User updated successfully!', 'success');
                    apiDemo.resetForm();
                    apiDemo.loadUsers(); // Refresh users list
                    apiDemo.switchTab('users'); // Switch to users tab
                    
                    // Reset edit mode
                    delete userForm.dataset.editMode;
                    delete userForm.dataset.userId;
                    apiDemo.elements.submitBtn.innerHTML = `
                        <span class="btn-text">Register User</span>
                        <span class="btn-loader" style="display: none;">
                            <svg class="spinner" viewBox="0 0 24 24">
                                <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"></circle>
                                <path d="M12 2a10 10 0 0 1 0 20" fill="none" stroke="currentColor" stroke-width="2"></path>
                            </svg>
                        </span>
                    `;
                } else {
                    apiDemo.showToast(result.message || 'Failed to update user', 'error');
                }
            } catch (error) {
                console.error('Error updating user:', error);
                apiDemo.showToast('Network error. Please try again.', 'error');
            } finally {
                apiDemo.setLoadingState(false);
            }
        }
    });
});
