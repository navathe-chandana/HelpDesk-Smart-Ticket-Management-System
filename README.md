# HelpDesk – Smart Support Ticket Management System

A full-stack support ticket management application built using the MERN stack. HelpDesk helps customers raise support tickets, support agents manage assigned issues, and administrators oversee the complete support workflow.

## Features

### Authentication and Authorization
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control.

### Customer
- Create support tickets.
- View and track personal tickets.
- Check ticket status and priority.
- Communicate with support agents through comments.

### Support Agent
- View assigned tickets.
- Update ticket status.
- Communicate with customers through comments.

### Administrator
- View all support tickets.
- Assign tickets to support agents.
- Create and manage support agents.
- View registered users.
- Monitor ticket statistics through the dashboard.

### Additional Features
- Search and filter tickets.
- Filter by status and priority.
- Ticket categories and priority levels.
- Dashboard statistics.
- Input validation and error handling.
- Responsive user interface.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| API Communication | Axios, REST APIs |
| Icons | Lucide React |
| Charts | Recharts |
| Development Tools | VS Code, Git, GitHub, Postman |

## Application Architecture

The application follows a client-server architecture.

```text
                  HelpDesk Application
                          |
              -------------------------
              |                       |
         React Frontend          Express Backend
              |                       |
         Axios API Calls       REST API Routes
                                      |
                            Authentication Middleware
                                      |
                         Controllers and Business Logic
                                      |
                                Mongoose Models
                                      |
                                MongoDB Atlas
```

## Project Structure

```text
HelpDesk/
│
├── client/
│   ├── public/
│   └── src/
│       ├── api/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── App.jsx
│       ├── App.css
│       ├── index.css
│       └── main.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── utils/
│   ├── .env.example
│   └── server.js
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js and npm
- MongoDB Atlas account
- Git
- VS Code (recommended)

### 1. Clone the Repository

```bash
git clone https://github.com/navathe-chandana/HelpDesk-Smart-Ticket-Management-System.git
```

Navigate into the project:

```bash
cd HelpDesk-Smart-Ticket-Management-System
```

### 2. Backend Setup

Open a terminal:

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder using `.env.example` as a reference.

Configure the following environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
```

Replace the placeholder values with your own MongoDB connection string and a secure JWT secret.

### 3. Create an Administrator Account

Configure the administrator details temporarily in your local `server/.env` file:

```env
ADMIN_NAME=Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_secure_admin_password
```

Run:

```bash
npm run create-admin
```

Use the configured administrator email and password to log in. Do not publish real credentials.

### 4. Start the Backend

From the `server` directory:

```bash
npm run dev
```

Backend default URL:

`http://localhost:5000`

### 5. Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Frontend default URL:

`http://localhost:5173`

Open the frontend URL in your browser.

## API Endpoints

All API endpoints use the base URL:

`http://localhost:5000/api`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Register a customer |
| POST | `/auth/login` | User login |
| GET | `/auth/me` | Get logged-in user |
| POST | `/tickets` | Create a ticket |
| GET | `/tickets` | Get accessible tickets |
| GET | `/tickets/:id` | Get ticket details |
| PUT | `/tickets/:id` | Update a ticket |
| PATCH | `/tickets/:id/assign` | Assign a ticket |
| DELETE | `/tickets/:id` | Delete a ticket |
| GET | `/tickets/:ticketId/comments` | Get ticket comments |
| POST | `/tickets/:ticketId/comments` | Add a comment |
| GET | `/admin/agents` | List support agents |
| POST | `/admin/agents` | Create a support agent |
| GET | `/admin/users` | List registered users |
| GET | `/dashboard` | Get dashboard statistics |

Protected endpoints require a valid JWT access token.

## Ticket Workflow

1. A customer registers and logs in.
2. The customer creates a support ticket.
3. The administrator views the ticket and assigns it to an agent.
4. The assigned agent reviews the issue and updates its status.
5. The customer and agent communicate through ticket comments.
6. The customer can track the ticket until it is resolved or closed.

## Security

- Passwords are hashed using bcryptjs.
- JWT tokens are used for authentication.
- Role-based middleware protects restricted endpoints.
- Customers can access their own tickets.
- Support agents can access their assigned tickets.
- Administrators have access to administrative operations.
- Environment variables are used for sensitive configuration.

## Screenshots

### 1. Login Page
![Login](screenshots/login.png)

### 2. Customer Dashboard
![Customer Dashboard](screenshots/dashboard.png)

### 3. Ticket Management
![Ticket Management](screenshots/tickets.png)

### 4. Ticket Details and Comments
![Ticket Details](screenshots/ticket-details.png)

### 5. Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

### 6. Agent Management
![Agent Management](screenshots/agent-management.png)

### 7. User Management
![User Management](screenshots/user-management.png)
## Future Improvements

- Email notifications for ticket updates.
- Ticket attachments.
- Advanced reporting and analytics.
- Automated ticket prioritization.
- Improved authentication using secure HttpOnly cookies and refresh tokens.

## Known Limitations

- JWT access tokens are currently stored in browser localStorage.
- Token refresh and revocation mechanisms are not implemented.
- Password reset functionality is not available.
- Automated unit and integration test suites have not yet been added.
- Email notifications and ticket attachments are not currently supported.

These limitations represent areas for future development and improvement.

## CodeZero Development Activities

CodeZero was used during development to explore the repository, review security implementation, and analyze application workflows.

### Activity 1: Repository Exploration and Security Validation
Explored the project architecture, authentication flow, database models, API structure, and existing security controls.

[View Activity 1 Report](code0-evidence/activity-1-repository-exploration/activity-report.md)

### Activity 2: Security Audit
Reviewed authentication, authorization, JWT handling, input validation, and potential security risks.

[View Activity 2 Report](code0-evidence/activity-2-security-audit/activity-report.md)

### Activity 3: Ticket Workflow and Edge-Case Analysis
Analyzed customer, admin, and support agent workflows and identified potential ticket-management edge cases.

[View Activity 3 Report](code0-evidence/activity-3-ticket-workflow-analysis/activity-report.md)

## Author

**Navathe Chandana Priya**

GitHub: https://github.com/navathe-chandana

## License

This project was developed as a software development internship assessment project.