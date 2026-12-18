# Vigil — Incident Response & SLA Management

![CI](https://github.com/Harika3579/vigil-sla/actions/workflows/ci.yml/badge.svg)

A MERN-stack incident management platform designed to help engineering and operations teams manage incidents, enforce structured response workflows, monitor Service Level Agreements (SLAs), and maintain an incident activity history.

Vigil combines **state-machine-based incident management, severity-based SLA calculation, request validation, and embedded activity timelines** in a centralized dashboard.

<p align="center">

**React · Node.js · Express.js · MongoDB · Mongoose · Vite · Zod**

</p>

---

## Table of Contents

1. [Problem Statement](#1-problem-statement)
2. [Features](#2-features)
3. [Technology Stack](#3-technology-stack)
4. [Application Architecture](#4-application-architecture)
5. [Project Structure](#5-project-structure)
6. [Database Design](#6-database-design)
7. [API Endpoints](#7-api-endpoints)
8. [Installation and Setup](#8-installation-and-setup)
9. [Testing](#9-testing)
10. [AI-Assisted Development Experience — Code0](#10-ai-assisted-development-experience--code0)
11. [Known Limitations](#11-known-limitations)
12. [Future Improvements](#12-future-improvements)
13. [Demo Video and Screenshots](#13-demo-video-and-screenshots)
14. [Author](#14-author)

---

## 1. Problem Statement

When engineering teams handle production incidents, tracking their status, response deadlines, and investigation history across different tools can become difficult.

Common problems include:

- Inconsistent incident status updates.
- Missed SLA deadlines.
- Invalid incident lifecycle transitions.
- Lack of centralized incident activity history.
- Difficulty filtering and prioritizing incidents by severity.

Vigil addresses these problems through a centralized incident management application that validates incident workflows, calculates SLA deadlines based on severity, and maintains a timeline of incident activities.

---

## 2. Features

### Incident Management

- Create incidents with title, description, service, severity, and assignee.
- View incidents through a centralized dashboard.
- Filter incidents by status, severity, and service.
- View detailed incident information.
- Add notes to incident timelines.

### State-Machine-Based Workflow

Vigil enforces incident transitions at the backend service layer.

The supported lifecycle is:

```text
OPEN
  |
  v
ACKNOWLEDGED
  |
  v
INVESTIGATING
  |
  v
RESOLVED
```

Invalid transitions, including skipped stages, backward transitions, and transitions after resolution, are rejected with an appropriate conflict response.

### Severity-Based SLA Management

Each incident receives an SLA deadline based on its severity.

| Severity | SLA Duration |
|---|---:|
| P1 | 1 hour |
| P2 | 4 hours |
| P3 | 24 hours |
| P4 | 72 hours |

The backend calculates and stores the `slaDueAt` timestamp when an incident is created.

The application evaluates SLA status dynamically against the deadline and displays breach information in the dashboard.

**Implementation detail:** SLA deadlines are persisted in MongoDB, while breach status is calculated dynamically rather than stored as a separate database field.

### Incident Activity Timeline

Each incident maintains an embedded timeline containing:

- `CREATED` — Incident creation.
- `STATUS_CHANGED` — Incident status transitions.
- `COMMENT_ADDED` — Notes added to an incident.

Timeline entries include relevant information such as the actor, message, timestamp, and status transition details where applicable.

### Validation and Error Handling

- Request validation using Zod.
- Centralized Express error-handling middleware.
- Appropriate HTTP status codes.
- Structured validation error responses.
- Invalid state transitions return `409 Conflict`.
- Unknown routes return a JSON error response.

### User Interface

- React-based incident dashboard.
- Incident creation modal.
- Incident details drawer.
- Status, severity, and service filters.
- Reusable UI components.
- Loading, empty, and error states.
- SLA status indicators.

---

## 3. Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Styling | CSS |
| Backend | Node.js |
| API Framework | Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Validation | Zod |
| Testing | Node.js built-in test runner |
| Development Environment | GitHub Codespaces |
| AI Development Tool | Code0 VS Code Extension |

---

## 4. Application Architecture

Vigil uses a feature-based React frontend and a layered Express backend.

### Architecture Diagram

![Vigil Application Architecture](assets/architecture.png)

### Architecture Overview

- **Frontend:** React components manage incident creation, filtering, listing, and details.
- **Backend:** Express routes, controllers, validators, and services separate responsibilities.
- **Business logic:** The incident service handles SLA calculations and valid status transitions.
- **Database:** MongoDB stores incident documents with embedded timeline entries.

### Architecture Highlights

- **Frontend:** Feature-based React components and centralized API communication.
- **Backend:** Separated routes, controllers, services, validators, and middleware.
- **Business Logic:** SLA calculations and state-machine-enforced incident transitions.
- **Database:** MongoDB documents with embedded incident timelines.
- **Error Handling:** Centralized validation and error responses.

### Backend Responsibilities

The backend separates responsibilities into dedicated modules:

| Layer | Responsibility |
|---|---|
| Routes | API endpoint definitions |
| Controllers | Handle incoming requests and responses |
| Services | Incident business logic and SLA calculations |
| Models | MongoDB document structure |
| Validators | Validate incoming request data |
| Middleware | Request validation and centralized error handling |
| Config | Environment configuration and database connection |

### Key Engineering Decisions

**1. Backend-enforced state machine**

Incident transitions are validated in the service layer instead of relying only on frontend controls. This prevents clients from bypassing workflow restrictions.

**2. Severity-based SLA calculation**

SLA durations are maintained centrally and calculated when incidents are created.

**3. Embedded timeline**

Timeline entries are stored within the incident document, keeping incident activity history associated with the corresponding incident.

**4. Centralized validation and error handling**

Request validation and error handling are separated from business logic, improving maintainability.

---

## 5. Project Structure

```text
vigil-sla/
│
├── assets/
│   ├── application_architecture.png
│   ├── dashboard.png
│   ├── create-incident.png
│   ├── incident-details.png
│   ├── activity-timeline.png
│   └── vigil-dashboard-demo.mp4
│
├── client/
│   └── src/
│       ├── features/
│       │   └── incidents/
│       │       ├── api/
│       │       │   └── incidentsApi.js
│       │       ├── components/
│       │       │   ├── CreateIncidentModal.jsx
│       │       │   ├── IncidentDrawer.jsx
│       │       │   ├── IncidentFilters.jsx
│       │       │   └── IncidentTable.jsx
│       │       └── hooks/
│       │           └── useIncidents.js
│       │
│       ├── lib/
│       │   └── httpClient.js
│       │
│       ├── shared/
│       │   └── ui/
│       │       ├── Badge.jsx
│       │       ├── EmptyState.jsx
│       │       └── ErrorBanner.jsx
│       │
│       ├── App.jsx
│       ├── main.jsx
│       └── styles.css
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js
│   │   │   └── env.js
│   │   ├── controllers/
│   │   │   └── incidentController.js
│   │   ├── middlewares/
│   │   │   ├── errorHandler.js
│   │   │   └── validateRequest.js
│   │   ├── models/
│   │   │   └── Incident.js
│   │   ├── routes/
│   │   │   ├── healthRoutes.js
│   │   │   └── incidentRoutes.js
│   │   ├── services/
│   │   │   └── incidentService.js
│   │   ├── validators/
│   │   │   └── incidentValidator.js
│   │   └── app.js
│   │
│   ├── tests/
│   │   └── incident.test.js
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## 6. Database Design

Vigil uses MongoDB with Mongoose for incident persistence.

### Incident Document

The incident model contains the following fields:

| Field | Description |
|---|---|
| title | Incident title |
| description | Incident description |
| service | Associated service |
| severity | P1, P2, P3, or P4 |
| status | Current incident status |
| assignee | Assigned individual |
| slaDueAt | Calculated SLA deadline |
| resolvedAt | Resolution timestamp |
| timeline | Embedded incident activity entries |
| createdAt | Creation timestamp |
| updatedAt | Last update timestamp |

### Database Indexes

The incident model defines indexes to support common filtering and sorting operations:

- `{ status, severity, createdAt }`
- `{ service, status }`

These indexes support common incident listing and filtering queries.

---

## 7. API Endpoints

The backend exposes RESTful APIs for incident management.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check backend and database health |
| GET | `/api/incidents` | Retrieve incidents with filters and pagination |
| POST | `/api/incidents` | Create an incident |
| PATCH | `/api/incidents/:id/status` | Update incident status |
| POST | `/api/incidents/:id/notes` | Add a timeline note |

### Example: Create Incident

`POST /api/incidents`

```json
{
  "title": "Checkout API 502 spike",
  "description": "Increased 502 responses from checkout service.",
  "service": "checkout",
  "severity": "P1",
  "assignee": "on-call engineer"
}
```

The backend validates the request, initializes the incident with `OPEN` status, calculates the SLA deadline, and creates the initial timeline entry.

### Example: Filter Incidents

```http
GET /api/incidents?status=OPEN&severity=P1
```

Supports filtering and pagination through query parameters.

### Example: Invalid Status Transition

Attempting to transition directly from `OPEN` to `RESOLVED` returns:

```json
{
  "code": "INVALID_STATE_TRANSITION"
}
```

HTTP status: `409 Conflict`.

---

## 8. Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account or accessible MongoDB instance
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/Harika3579/vigil-sla.git

cd vigil-sla
```

### Step 2: Configure the Backend

```bash
cd server
npm install
```

Create a `.env` file using the provided example:

```bash
cp .env.example .env
```

Configure the required environment variables in `server/.env`, including your MongoDB connection string and backend settings.

Never commit your actual `.env` file or database credentials.

### Step 3: Configure the Frontend

Open another terminal:

```bash
cd client
npm install
```

Configure the frontend environment using the settings expected by the Vite development proxy and `httpClient.js`.

### Step 4: Start the Backend

```bash
cd server
npm run dev
```

### Step 5: Start the Frontend

In another terminal:

```bash
cd client
npm run dev
```

Open the local frontend URL displayed by Vite.

---

## 9. Testing

Vigil includes an automated test suite using the Node.js built-in test runner.

The tests are designed to validate important business rules and application behavior without requiring a live MongoDB connection.

### Run Tests

```bash
cd server
npm test
```

### Test Coverage

| Test | Expected behavior |
|---|---|
| SLA calculation | Calculates deadlines for P1, P2, P3, and P4 |
| Invalid transitions | Rejects skipped, backward, and post-resolution transitions |
| Valid transitions | Allows the complete incident lifecycle |
| Empty incident payload | Reports required-field validation errors |
| Valid incident payload | Accepts valid incident data |
| Unsupported status | Rejects invalid status values |
| Route mounting | Ensures incident routes are mounted before the not-found handler |

### Latest Test Results

**7 tests passed, 0 failed.**

```text
✔ calculates SLA deadlines for each severity
✔ rejects skipped, backward, and post-resolved transitions
✔ allows valid transitions step by step through resolution
✔ create schema reports required fields for an empty payload
✔ create schema accepts a valid incident payload
✔ status schema rejects an unsupported status
✔ mounts incident endpoints before the not-found handler

ℹ tests 7
ℹ pass 7
ℹ fail 0
```

These results were obtained using:

```bash
npm test
```

---

## 10. AI-Assisted Development Experience — Code0

Code0, the VS Code extension provided for the Frigga Cloud assessment, was used as an AI development assistant throughout the development of Vigil.

Rather than relying on generated code without verification, the development process involved reviewing implementation decisions, running API requests, checking database connectivity, debugging integration issues, and executing automated tests.

### Development Activities Using Code0

**1. Backend Architecture and Setup**

- Used Code0 to scaffold the Node.js and Express backend.
- Assisted with Mongoose integration, environment configuration, database connectivity, and health-check APIs.
- Independently verified MongoDB connectivity through the health endpoint.

**Outcome:** Established the backend foundation with separated configuration, routing, and error-handling responsibilities.

**2. Incident Management and Business Logic**

- Used Code0 to assist with incident service implementation.
- Developed severity-based SLA calculation and state-machine transition logic.
- Added request validation and incident timeline functionality.

**Independent verification:** Tested valid and invalid transitions, SLA calculations, and request validation.

**Outcome:** Implemented backend-enforced incident workflows and SLA management.

**3. React Dashboard Development**

- Used Code0 to scaffold the feature-based React frontend.
- Assisted with incident listing, filtering, creation, details, status updates, and notes.
- Added reusable UI components and application loading, empty, and error states.

**Independent verification:** Checked frontend rendering, API integration, incident creation, and SLA indicators in the browser.

**Outcome:** Built an interactive dashboard connected to the Express backend.

**4. API Integration and Debugging**

- Used Code0 to investigate the incident API mounting issue that caused a `404` response.
- Assisted with correcting the Vite development proxy and frontend HTTP client configuration.
- Reviewed the frontend/backend integration after the changes.

**Independent verification:** Used API requests, terminal inspection, and browser testing to verify the integration.

**Outcome:** Corrected the API routing and Codespaces development configuration.

**5. Automated Testing**

- Used Code0 to assist with adding a lightweight test suite using Node.js's built-in test runner.
- Added tests for SLA calculations, incident transitions, validators, and route mounting.
- Added the `npm test` script.

**Independent verification:** Executed `npm test` and inspected the test results.

**Outcome:** Achieved 7 passing automated tests without requiring a live MongoDB connection.

### Reflection

Code0 accelerated application scaffolding, component development, debugging, and test creation. Independent verification remained an important part of the process, particularly for business logic, database connectivity, API behavior, and state transitions.

The development experience helped strengthen my understanding of full-stack architecture, backend validation, API integration, and testing AI-assisted code.

---

## 11. Known Limitations

The current implementation has the following limitations:

- Authentication and role-based access control are not implemented.
- Incident reopening is not supported.
- Timeline entries are embedded in incident documents but are not protected by an immutable audit mechanism.
- SLA breach status is dynamically evaluated rather than persisted as a separate field.
- Real-time push updates are not implemented.
- The application has been developed and tested in GitHub Codespaces; it does not currently have a permanent public deployment.

---

## 12. Future Improvements

Potential future enhancements include:

- Authentication and role-based permissions.
- Incident assignment and team management.
- Real-time incident updates using WebSockets.
- SLA notifications and escalation workflows.
- Advanced incident analytics and reporting.
- More extensive API integration and end-to-end testing.
- Production deployment.

---

## 13. Demo Video and Screenshots

This section provides a visual walkthrough of the Vigil dashboard and its incident management workflows.

### Demo Video

The demo video demonstrates incident creation, severity-based SLA tracking, incident status transitions, activity timelines, and filtering.

[▶ Watch the Vigil Dashboard Demo](https://drive.google.com/file/d/12eWKnAWDoi-SZuAPNcBMrQTfMvi49YaE/view?usp=sharing)

### Dashboard Overview

The main dashboard provides an overview of incidents, their current statuses, severity levels, SLA conditions, and filtering options.

![Vigil Dashboard Overview](assets/dashboard.png)

### Incident Creation

Users can create incidents by providing a title, description, associated service, severity, and assignee.

![Vigil Create Incident](assets/create-incident.png)

### Incident Details

The incident details panel displays the incident information, severity, status, SLA deadline, and resolution details.

![Vigil Incident Details](assets/incident-details.png)

### Incident Activity Timeline

The activity timeline records incident creation, status transitions, and comments, providing a chronological view of incident activity.

![Vigil Activity Timeline](assets/activity-timeline.png)

### Development Environment

**Development environment:** GitHub Codespaces

**Repository:** [Harika3579/vigil-sla](https://github.com/Harika3579/vigil-sla)

**Frontend:** React + Vite

**Backend:** Node.js + Express.js

The application was tested using the Codespaces development environment. The development URLs are session-scoped and are not permanent public deployment links.

---

## 14. Author

**Harika R**

B.Tech — Artificial Intelligence and Machine Learning

GitHub: [Harika3579](https://github.com/Harika3579)

---

<p align="center">

*Vigil — Bringing structure, accountability, and visibility to incident response.*

</p>
