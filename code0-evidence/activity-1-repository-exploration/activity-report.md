# Activity 1: Repository Exploration and Security Validation

## 1. Objective
To understand the existing HelpDesk MERN application, explore its architecture and workflow, and validate important implementation details by inspecting the source code.

## 2. Tool Used
- Tool: CodeZero (VS Code Extension)
- AI Provider: OpenRouter

## 3. Task 1: Repository Exploration

### Task Given to CodeZero
I asked CodeZero to explore the HelpDesk repository and explain:
- Overall project architecture.
- Frontend and backend structure.
- Technologies and dependencies used.
- Authentication and authorization workflow.
- User roles and permissions.
- Database models and relationships.
- Available API endpoints.
- Main application workflow.

### Outcome
CodeZero analyzed the repository and provided an overview of the application architecture, technology stack, authentication flow, user roles, database models, and API structure.

## 4. Task 2: Security Validation

### Task Given to CodeZero
I asked CodeZero to verify important implementation details by inspecting the actual source code, particularly:
- Environment variable configuration.
- Input validation.
- Role-based authorization.
- JWT authentication and expiration.
- Password hashing.
- Token storage on the frontend.
- Missing or partially implemented security features.

### Outcome
CodeZero inspected relevant frontend and backend files and identified implemented security controls, potential risks, and areas requiring improvement.

Some findings included:
- JWT tokens are stored in localStorage.
- JWT expiration is configured for one day.
- Password hashing uses bcrypt.
- Role-based access control is implemented through middleware and controller-level checks.
- Input validation is present in some operations but could be improved.
- Password reset and token revocation mechanisms are not implemented.

## 5. Independent Verification
I reviewed the relevant source files to cross-check the findings, including:
- `server/.env.example`
- `server/middleware/authMiddleware.js`
- `server/controllers/authController.js`
- `server/controllers/ticketController.js`
- `server/utils/generateToken.js`
- `client/src/context/AuthContext.jsx`
- `client/src/api/axios.js`

## 6. Outcome
This activity helped me understand the existing application structure, trace authentication and authorization workflows, and distinguish implemented security features from potential improvements.

## 7. Evidence
Screenshots included:
- 01-repository-exploration.png
- 02-security-validation-review.png
- 03-verified-findings.png