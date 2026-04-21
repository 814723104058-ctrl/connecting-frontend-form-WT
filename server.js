const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const joi = require('joi');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'users.json');

// Middleware
app.use(helmet());
app.use(cors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));

// Validation schemas
const userSchema = joi.object({
    name: joi.string().min(2).max(100).required().messages({
        'string.empty': 'Name is required',
        'string.min': 'Name must be at least 2 characters',
        'string.max': 'Name must not exceed 100 characters'
    }),
    email: joi.string().email().required().messages({
        'string.email': 'Please provide a valid email address',
        'any.required': 'Email is required'
    }),
    age: joi.number().integer().min(1).max(120).required().messages({
        'number.base': 'Age must be a number',
        'number.integer': 'Age must be an integer',
        'number.min': 'Age must be at least 1',
        'number.max': 'Age must not exceed 120'
    }),
    phone: joi.string().pattern(/^[+]?[\d\s()-]+$/).optional().messages({
        'string.pattern.base': 'Please provide a valid phone number'
    }),
    address: joi.object({
        street: joi.string().min(5).max(200).required(),
        city: joi.string().min(2).max(100).required(),
        state: joi.string().min(2).max(50).required(),
        zipCode: joi.string().pattern(/^\d{5}(-\d{4})?$/).required()
    }).optional(),
    skills: joi.array().items(joi.string().min(2)).optional(),
    experience: joi.number().min(0).max(50).optional(),
    bio: joi.string().max(500).optional(),
    isActive: joi.boolean().optional().default(true)
});

// Data storage functions
async function loadData() {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        // If file doesn't exist or is empty, return empty array
        return [];
    }
}

async function saveData(data) {
    try {
        // Ensure data directory exists
        await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
        await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('Error saving data:', error);
        throw error;
    }
}

// Utility functions
function sendSuccess(res, data, message = 'Success', statusCode = 200) {
    res.status(statusCode).json({
        success: true,
        message,
        data,
        timestamp: new Date().toISOString()
    });
}

function sendError(res, message, statusCode = 400, details = null) {
    res.status(statusCode).json({
        success: false,
        message,
        details,
        timestamp: new Date().toISOString()
    });
}

// API Routes

// GET /api/users - Get all users
app.get('/api/users', async (req, res) => {
    try {
        const users = await loadData();
        const { page = 1, limit = 10, search, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
        
        let filteredUsers = users;
        
        // Search functionality
        if (search) {
            filteredUsers = users.filter(user => 
                user.name.toLowerCase().includes(search.toLowerCase()) ||
                user.email.toLowerCase().includes(search.toLowerCase())
            );
        }
        
        // Sorting
        filteredUsers.sort((a, b) => {
            const aValue = a[sortBy];
            const bValue = b[sortBy];
            
            if (sortOrder === 'asc') {
                return aValue > bValue ? 1 : -1;
            } else {
                return aValue < bValue ? 1 : -1;
            }
        });
        
        // Pagination
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + parseInt(limit);
        const paginatedUsers = filteredUsers.slice(startIndex, endIndex);
        
        sendSuccess(res, {
            users: paginatedUsers,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(filteredUsers.length / limit),
                totalUsers: filteredUsers.length,
                hasNext: endIndex < filteredUsers.length,
                hasPrev: startIndex > 0
            }
        });
    } catch (error) {
        console.error('Error fetching users:', error);
        sendError(res, 'Failed to fetch users', 500);
    }
});

// GET /api/users/:id - Get user by ID
app.get('/api/users/:id', async (req, res) => {
    try {
        const users = await loadData();
        const user = users.find(u => u.id === req.params.id);
        
        if (!user) {
            return sendError(res, 'User not found', 404);
        }
        
        sendSuccess(res, user);
    } catch (error) {
        console.error('Error fetching user:', error);
        sendError(res, 'Failed to fetch user', 500);
    }
});

// POST /api/users - Create new user
app.post('/api/users', async (req, res) => {
    try {
        // Validate input
        const { error, value } = userSchema.validate(req.body);
        if (error) {
            return sendError(res, 'Validation failed', 400, error.details);
        }
        
        const users = await loadData();
        
        // Check for duplicate email
        const existingUser = users.find(u => u.email === value.email);
        if (existingUser) {
            return sendError(res, 'Email already exists', 409);
        }
        
        // Create new user
        const newUser = {
            id: uuidv4(),
            ...value,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        users.push(newUser);
        await saveData(users);
        
        sendSuccess(res, newUser, 'User created successfully', 201);
    } catch (error) {
        console.error('Error creating user:', error);
        sendError(res, 'Failed to create user', 500);
    }
});

// PUT /api/users/:id - Update user
app.put('/api/users/:id', async (req, res) => {
    try {
        const { error, value } = userSchema.validate(req.body);
        if (error) {
            return sendError(res, 'Validation failed', 400, error.details);
        }
        
        const users = await loadData();
        const userIndex = users.findIndex(u => u.id === req.params.id);
        
        if (userIndex === -1) {
            return sendError(res, 'User not found', 404);
        }
        
        // Check for duplicate email (excluding current user)
        const existingUser = users.find(u => u.email === value.email && u.id !== req.params.id);
        if (existingUser) {
            return sendError(res, 'Email already exists', 409);
        }
        
        // Update user
        const updatedUser = {
            ...users[userIndex],
            ...value,
            updatedAt: new Date().toISOString()
        };
        
        users[userIndex] = updatedUser;
        await saveData(users);
        
        sendSuccess(res, updatedUser, 'User updated successfully');
    } catch (error) {
        console.error('Error updating user:', error);
        sendError(res, 'Failed to update user', 500);
    }
});

// DELETE /api/users/:id - Delete user
app.delete('/api/users/:id', async (req, res) => {
    try {
        const users = await loadData();
        const userIndex = users.findIndex(u => u.id === req.params.id);
        
        if (userIndex === -1) {
            return sendError(res, 'User not found', 404);
        }
        
        const deletedUser = users[userIndex];
        users.splice(userIndex, 1);
        await saveData(users);
        
        sendSuccess(res, deletedUser, 'User deleted successfully');
    } catch (error) {
        console.error('Error deleting user:', error);
        sendError(res, 'Failed to delete user', 500);
    }
});

// POST /api/users/bulk - Bulk operations
app.post('/api/users/bulk', async (req, res) => {
    try {
        const { operation, users } = req.body;
        
        if (!operation || !users || !Array.isArray(users)) {
            return sendError(res, 'Invalid bulk operation request', 400);
        }
        
        const existingUsers = await loadData();
        let results = [];
        
        switch (operation) {
            case 'create':
                for (const userData of users) {
                    const { error, value } = userSchema.validate(userData);
                    if (error) {
                        results.push({ success: false, error: error.details[0].message, data: userData });
                        continue;
                    }
                    
                    const existingUser = existingUsers.find(u => u.email === value.email);
                    if (existingUser) {
                        results.push({ success: false, error: 'Email already exists', data: userData });
                        continue;
                    }
                    
                    const newUser = {
                        id: uuidv4(),
                        ...value,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                    };
                    
                    existingUsers.push(newUser);
                    results.push({ success: true, data: newUser });
                }
                break;
                
            case 'delete':
                for (const userId of users) {
                    const userIndex = existingUsers.findIndex(u => u.id === userId);
                    if (userIndex === -1) {
                        results.push({ success: false, error: 'User not found', data: { id: userId } });
                        continue;
                    }
                    
                    const deletedUser = existingUsers[userIndex];
                    existingUsers.splice(userIndex, 1);
                    results.push({ success: true, data: deletedUser });
                }
                break;
                
            default:
                return sendError(res, 'Invalid operation', 400);
        }
        
        await saveData(existingUsers);
        
        const successCount = results.filter(r => r.success).length;
        const failureCount = results.length - successCount;
        
        sendSuccess(res, {
            results,
            summary: {
                total: results.length,
                successful: successCount,
                failed: failureCount
            }
        }, `Bulk ${operation} completed`);
    } catch (error) {
        console.error('Error in bulk operation:', error);
        sendError(res, 'Bulk operation failed', 500);
    }
});

// GET /api/stats - Get API statistics
app.get('/api/stats', async (req, res) => {
    try {
        const users = await loadData();
        const stats = {
            totalUsers: users.length,
            activeUsers: users.filter(u => u.isActive).length,
            inactiveUsers: users.filter(u => !u.isActive).length,
            averageAge: users.length > 0 ? Math.round(users.reduce((sum, u) => sum + (u.age || 0), 0) / users.length) : 0,
            recentUsers: users.filter(u => {
                const createdAt = new Date(u.createdAt);
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return createdAt > weekAgo;
            }).length,
            usersByAgeGroup: {
                '18-25': users.filter(u => u.age >= 18 && u.age <= 25).length,
                '26-35': users.filter(u => u.age >= 26 && u.age <= 35).length,
                '36-45': users.filter(u => u.age >= 36 && u.age <= 45).length,
                '46-55': users.filter(u => u.age >= 46 && u.age <= 55).length,
                '56+': users.filter(u => u.age >= 56).length
            }
        };
        
        sendSuccess(res, stats);
    } catch (error) {
        console.error('Error fetching stats:', error);
        sendError(res, 'Failed to fetch statistics', 500);
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    sendSuccess(res, {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development',
        version: '1.0.0'
    });
});

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Unhandled error:', error);
    sendError(res, 'Internal server error', 500, process.env.NODE_ENV === 'development' ? error.message : null);
});

// 404 handler
app.use('*', (req, res) => {
    sendError(res, 'Endpoint not found', 404);
});

// Start server
app.listen(PORT, () => {
    console.log(`\x1b[36m=== Frontend-Backend API Demo ===\x1b[0m`);
    console.log(`\x1b[32mServer running on: http://localhost:${PORT}\x1b[0m`);
    console.log(`\x1b[33mAPI Documentation: http://localhost:${PORT}/api/health\x1b[0m`);
    console.log(`\x1b[33mFrontend Demo: http://localhost:${PORT}\x1b[0m`);
    console.log(`\x1b[31mPress Ctrl+C to stop the server\x1b[0m\n`);
});

module.exports = app;
