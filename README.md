# Frontend-Backend API Demo

A comprehensive demonstration of connecting frontend forms with backend API using the Fetch API. This project showcases modern web development practices including form validation, error handling, loading states, and real-time user feedback.

## Features

### Backend API (Express.js)
- **RESTful API** - Complete CRUD operations with proper HTTP methods
- **Data Validation** - Server-side validation using Joi schema
- **Error Handling** - Comprehensive error responses with proper status codes
- **CORS Support** - Cross-origin resource sharing configuration
- **Data Persistence** - JSON file-based storage with automatic file management
- **Pagination** - Efficient data retrieval with pagination and search
- **Bulk Operations** - Support for bulk create and delete operations
- **Statistics** - API endpoints for analytics and reporting

### Frontend Interface
- **Multi-tab Interface** - Form, Users, and API testing tabs
- **Real-time Validation** - Client-side form validation with instant feedback
- **Loading States** - Visual feedback during API requests
- **User Management** - Complete CRUD interface with search and sorting
- **API Testing** - Built-in API testing interface
- **Responsive Design** - Mobile-friendly interface with adaptive layouts
- **Accessibility** - ARIA labels, keyboard navigation, and screen reader support

### Integration Features
- **Fetch API** - Modern JavaScript fetch for HTTP requests
- **Error Handling** - Graceful error handling with user-friendly messages
- **Toast Notifications** - Non-intrusive success and error messages
- **Modal Dialogs** - User detail modals with edit/delete functionality
- **Character Counters** - Real-time character counting for text areas
- **Sample Data** - One-click sample data filling for testing

## Quick Start

### Prerequisites
- Node.js 14.0.0 or higher
- npm or yarn package manager

### Installation

1. **Clone and Install**
```bash
cd FrontendBackendAPI
npm install
```

2. **Environment Setup**
```bash
# Copy environment file
cp .env.example .env

# Edit configuration if needed
vim .env
```

3. **Start the Server**
```bash
# Development mode
npm run dev

# Production mode
npm start
```

4. **Access the Application**
- Open your browser and navigate to: `http://localhost:3000`
- The application will serve both the frontend and API from the same server

## API Endpoints

### User Management

#### GET /api/users
Get all users with pagination and search capabilities.

**Query Parameters:**
- `page` (number) - Page number (default: 1)
- `limit` (number) - Items per page (default: 10)
- `search` (string) - Search by name or email
- `sortBy` (string) - Sort field (createdAt, name, age)
- `sortOrder` (string) - Sort order (asc, desc)

**Example:**
```bash
curl "http://localhost:3000/api/users?page=1&limit=5&search=john&sortBy=name&sortOrder=asc"
```

**Response:**
```json
{
  "success": true,
  "message": "Success",
  "data": {
    "users": [...],
    "pagination": {
      "currentPage": 1,
      "totalPages": 10,
      "totalUsers": 95,
      "hasNext": true,
      "hasPrev": false
    }
  },
  "timestamp": "2024-03-19T10:30:00.000Z"
}
```

#### GET /api/users/:id
Get a specific user by ID.

**Example:**
```bash
curl "http://localhost:3000/api/users/123e4567-e89b-12d3-a456-426614174000"
```

#### POST /api/users
Create a new user.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "age": 30,
  "phone": "+1-555-0123",
  "address": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001"
  },
  "skills": ["JavaScript", "React", "Node.js"],
  "experience": 5,
  "bio": "Software developer with 5 years of experience..."
}
```

**Example:**
```bash
curl -X POST "http://localhost:3000/api/users" \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","age":30}'
```

#### PUT /api/users/:id
Update an existing user.

**Example:**
```bash
curl -X PUT "http://localhost:3000/api/users/123e4567-e89b-12d3-a456-426614174000" \
  -H "Content-Type: application/json" \
  -d '{"name":"John Updated","age":31}'
```

#### DELETE /api/users/:id
Delete a user.

**Example:**
```bash
curl -X DELETE "http://localhost:3000/api/users/123e4567-e89b-12d3-a456-426614174000"
```

### Bulk Operations

#### POST /api/users/bulk
Perform bulk operations on multiple users.

**Request Body:**
```json
{
  "operation": "create",
  "users": [
    {"name": "User 1", "email": "user1@example.com", "age": 25},
    {"name": "User 2", "email": "user2@example.com", "age": 30}
  ]
}
```

### Utility Endpoints

#### GET /api/stats
Get application statistics.

**Response:**
```json
{
  "success": true,
  "data": {
    "totalUsers": 95,
    "activeUsers": 87,
    "inactiveUsers": 8,
    "averageAge": 32,
    "recentUsers": 12,
    "usersByAgeGroup": {
      "18-25": 15,
      "26-35": 35,
      "36-45": 25,
      "46-55": 15,
      "56+": 5
    }
  }
}
```

#### GET /api/health
Health check endpoint for monitoring.

**Response:**
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2024-03-19T10:30:00.000Z",
    "uptime": 3600.5,
    "environment": "development",
    "version": "1.0.0"
  }
}
```

## Frontend Implementation

### Form Validation

The frontend implements comprehensive form validation with real-time feedback:

```javascript
validateField(field) {
    const fieldName = field.name;
    const value = field.value.trim();
    let isValid = true;
    let errorMessage = '';

    switch (fieldName) {
        case 'email':
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                errorMessage = 'Please provide a valid email address';
                isValid = false;
            }
            break;
        // ... other validation rules
    }

    if (!isValid) {
        field.classList.add('error');
        document.getElementById(`${fieldName}-error`).textContent = errorMessage;
    }

    return isValid;
}
```

### Fetch API Integration

Modern Fetch API usage with proper error handling:

```javascript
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
            this.loadUsers();
        } else {
            this.showToast(result.message || 'Failed to create user', 'error');
        }
    } catch (error) {
        this.showToast('Network error. Please try again.', 'error');
    } finally {
        this.setLoadingState(false);
    }
}
```

### Loading States

Visual feedback during API operations:

```javascript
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
```

## Project Structure

```
FrontendBackendAPI/
|
|--- server.js                 # Express.js API server
|--- package.json              # Dependencies and scripts
|--- .env.example             # Environment variables template
|
|--- public/                  # Frontend static files
|   |--- index.html          # Main HTML page
|   |--- styles.css           # CSS styling
|   |--- script.js            # Frontend JavaScript
|
|--- data/                    # Data storage (created automatically)
|   |--- users.json           # User data file
|
|--- README.md                # Documentation
```

## Data Model

### User Schema

```javascript
{
  "id": "uuid-string",           // Unique identifier
  "name": "string",               // Full name (2-100 chars)
  "email": "string",              // Valid email address
  "age": "number",                // Age (1-120)
  "phone": "string (optional)",   // Phone number
  "address": {                    // Address object (optional)
    "street": "string",
    "city": "string",
    "state": "string",
    "zipCode": "string"
  },
  "skills": ["string"],           // Array of skills
  "experience": "number",         // Years of experience (0-50)
  "bio": "string",                // Bio text (max 500 chars)
  "isActive": "boolean",          // Active status
  "createdAt": "iso-string",      // Creation timestamp
  "updatedAt": "iso-string"       // Last update timestamp
}
```

## Error Handling

### Backend Error Responses

The API provides structured error responses:

```json
{
  "success": false,
  "message": "Validation failed",
  "details": [
    {
      "message": "Name must be at least 2 characters",
      "path": "name",
      "type": "string.min"
    }
  ],
  "timestamp": "2024-03-19T10:30:00.000Z"
}
```

### Frontend Error Handling

Graceful error handling with user feedback:

```javascript
try {
    const response = await fetch(url, options);
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || 'Request failed');
    }

    // Handle success
} catch (error) {
    console.error('Error:', error);
    this.showToast(error.message || 'Network error', 'error');
}
```

## CORS Configuration

The server is configured to handle cross-origin requests:

```javascript
app.use(cors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
```

## Testing the API

### Using curl

```bash
# Create a user
curl -X POST "http://localhost:3000/api/users" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","age":25}'

# Get all users
curl "http://localhost:3000/api/users"

# Get specific user
curl "http://localhost:3000/api/users/{user-id}"

# Update user
curl -X PUT "http://localhost:3000/api/users/{user-id}" \
  -H "Content-Type: application/json" \
  -d '{"name":"Updated Name"}'

# Delete user
curl -X DELETE "http://localhost:3000/api/users/{user-id}"
```

### Using JavaScript

```javascript
// Create user
const createUser = async (userData) => {
    const response = await fetch('http://localhost:3000/api/users', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData)
    });
    
    return await response.json();
};

// Get users
const getUsers = async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await fetch(`http://localhost:3000/api/users?${queryString}`);
    return await response.json();
};
```

## Security Considerations

### Input Validation
- Server-side validation using Joi schemas
- Client-side validation for immediate feedback
- SQL injection prevention (though using JSON file storage)
- XSS protection through input sanitization

### CORS Security
- Restricted origins in development
- Proper headers configuration
- Credentials handling

### Data Protection
- No sensitive data in responses
- Error message sanitization
- Rate limiting considerations (can be added)

## Performance Optimization

### Frontend Optimization
- Lazy loading of user data
- Pagination for large datasets
- Debounced search functionality
- Optimized re-rendering

### Backend Optimization
- Efficient data access patterns
- Response caching opportunities
- Memory usage optimization
- File I/O optimization

## Development Features

### Hot Reloading
The development server supports hot reloading with nodemon:

```bash
npm run dev
```

### Environment Variables
Configure different environments:

```bash
# Development
NODE_ENV=development

# Production
NODE_ENV=production
PORT=80
```

### Logging
Comprehensive logging with Morgan:

```javascript
app.use(morgan('combined'));
```

## Deployment

### Production Deployment

1. **Build and Start**
```bash
npm install --production
npm start
```

2. **Environment Setup**
```bash
export NODE_ENV=production
export PORT=80
```

3. **Process Management**
```bash
# Using PM2
npm install -g pm2
pm2 start server.js --name "api-demo"
```

### Docker Deployment

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## Troubleshooting

### Common Issues

**CORS Errors**
- Check server CORS configuration
- Verify frontend URL matches allowed origins
- Ensure proper headers are sent

**Form Validation Issues**
- Check validation rules in both frontend and backend
- Verify field names match between frontend and backend
- Check for required fields

**Data Persistence Issues**
- Verify data directory permissions
- Check file system access
- Monitor for file corruption

**Network Errors**
- Check server is running
- Verify port availability
- Check firewall settings

### Debug Mode

Enable debug logging:

```javascript
// Add to server.js
const DEBUG = process.env.NODE_ENV === 'development';

function debugLog(message, data) {
    if (DEBUG) {
        console.log('Debug:', message, data);
    }
}
```

## Browser Compatibility

### Supported Browsers
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

### Modern JavaScript Features
- ES6 Classes and Arrow Functions
- Async/Await
- Fetch API
- Template Literals
- Destructuring Assignment

### Polyfills (if needed)
```html
<!-- For older browsers -->
<script src="https://polyfill.io/v3/polyfill.min.js?features=fetch"></script>
```

## Contributing

### Development Guidelines
1. Follow ESLint configuration
2. Write tests for new features
3. Update documentation
4. Test in multiple browsers
5. Consider accessibility

### Code Style
- Use modern JavaScript patterns
- Implement proper error handling
- Add meaningful comments
- Follow consistent naming conventions

## License

MIT License - Feel free to use in personal and commercial projects.

---

**Built with modern web standards, comprehensive error handling, and excellent user experience in mind.**
