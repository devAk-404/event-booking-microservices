# Design Document

## 1. Overview

The Event Booking Platform is designed as a multi-tenant microservices-based application supporting multiple organizations, event management, seat booking, notifications, auditing, and analytics.

The system follows domain-driven service boundaries and asynchronous event-driven communication to improve scalability, maintainability, and fault tolerance.

Key goals:

* Multi-tenancy support
* Fault tolerance
* Scalability
* Production readiness
* Service isolation
* Event-driven architecture
* Secure role-based access control

---

# 2. Architecture Overview

```text
Frontend (React)
       |
       v
+-------------------+
|    API Gateway    |
+-------------------+
       |
       +----------------------+
       |                      |
       v                      v
+-------------+      +----------------+
| Auth Service|<---->| Booking Service|
+-------------+ gRPC +----------------+
       ^                      |
       |                      |
       |                      v
       |              +----------------+
       |              | Event Service  |
       |              +----------------+
       |
       +------------------------------------+

RabbitMQ Event Bus
       |
       +--------------------+
       |                    |
       v                    v
+----------------+   +----------------+
| Notification   |   | Audit Service  |
| Service        |   |                |
+----------------+   +----------------+

Redis
 |
 +-- Rate Limiting
 +-- Event Caching

PostgreSQL
 |
 +-- Users
 +-- Organizations
 +-- Bookings

MongoDB
 |
 +-- Audit Logs
 +-- Notification Logs
 +-- Event Activity Logs
```

---

# 3. Service Responsibilities

## API Gateway

Acts as the single entry point for all client requests.

Responsibilities:

* Request routing
* JWT verification
* Authentication middleware
* Redis-backed rate limiting
* Correlation ID generation
* Global error handling
* Request logging
* Proxying requests to downstream services

Benefits:

* Centralized security
* Reduced duplication
* Consistent request handling

---

## Auth Service

Responsible for identity and access management.

Features:

* User registration
* Login
* Refresh token flow
* JWT generation
* Role-based access control
* Organization management
* User management
* User activation/deactivation

Supported Roles:

### Super Admin

Can:

* Create organizations
* Update organizations
* Disable organizations
* Create organization admins
* View system analytics
* View audit logs
* View notification logs
* View all bookings
* View all events

### Organization Admin

Can:

* Create users within own organization
* Disable users
* View users
* Manage organization events
* View organization bookings
* View organization analytics

### Customer

Can:

* Register
* Login
* Browse events
* Create bookings
* Cancel bookings
* View booking history

Organization isolation is enforced using organization identifiers extracted from authenticated JWT tokens.

---

## Event Service

Responsible for event lifecycle management.

Features:

* Create event
* Update event
* Delete event
* Publish event
* Seat management
* Event search
* Event filtering

Only Organization Admins can manage events belonging to their organization.

Customers can only view published events.

Super Admins can view all events but cannot modify them.

---

## Booking Service

Responsible for reservation and booking workflows.

Booking States:

```text
Requested
    ↓
Reserved
    ↓
Confirmed
    ↓
Cancelled
```

Features:

* Seat reservation
* Booking confirmation
* Booking cancellation
* Booking history
* Analytics

Business Rules:

* One seat per booking
* Only booking owner can confirm reserved booking
* Only booking owner can cancel booking
* Customers cannot access bookings of other organizations
* Organization admins can only view bookings within their organization
* Super Admin can view all bookings

---

## Notification Service

Consumes asynchronous events from RabbitMQ.

Processes:

* Booking created
* Booking confirmed
* Booking cancelled
* Event published
* Event updated
* Event cancelled

Current storage:

* Notification logs in MongoDB

Future enhancements:

* Email notifications
* Push notifications
* SMS notifications
* Notification center APIs

---

## Audit Service

Responsible for immutable activity tracking.

Tracks:

* User creation
* Organization creation
* Event creation
* Event updates
* Event deletion
* Booking operations
* Login activity

Logs are stored separately from transactional data to improve scalability and maintain immutability.

---

# 4. Communication Strategy

## REST

Used for:

* Frontend → API Gateway
* External client communication

Benefits:

* Simplicity
* Standardization
* Swagger support

---

## gRPC

Used for internal service communication.

Examples:

* Booking Service → Auth Service
* Booking Service → Event Service

Used to fetch:

* User information
* Organization information
* Event information

Benefits:

* Lower latency
* Strong contracts
* Efficient serialization

---

## RabbitMQ

Used for asynchronous communication.

Examples:

* Booking Created
* Booking Confirmed
* Booking Cancelled
* Event Published
* Event Updated

Consumers:

* Notification Service
* Audit Service

Implemented Features:

* Retry mechanism
* Dead Letter Queue (DLQ)
* Idempotent event processing

---

# 5. Multi-Tenant Architecture

The platform follows logical tenant isolation.

Every authenticated user belongs to an organization.

Organization ID is extracted from JWT claims and enforced at the service layer.

Examples:

* Organization Admin sees only organization events
* Organization Admin sees only organization bookings
* Customers see only organization events
* Customers see only own bookings
* Super Admin bypasses organization filters

Current Approach:

* Shared database
* Shared schema
* Organization-level filtering

---

# 6. Database Design

## PostgreSQL

Used for transactional consistency.

Stores:

* Users
* Organizations
* Bookings

Reason:

* Strong ACID guarantees
* Relational integrity
* Transaction support

---

## MongoDB

Used for append-only and log-heavy workloads.

Stores:

* Audit Logs
* Notification Logs
* Event Activity Logs

Reason:

* Flexible schema
* High write throughput
* Better suited for log storage

---

# 7. Caching Strategy

Redis is used for:

* Event listings
* Event details
* Rate limiting

Cache invalidation occurs when:

* Event created
* Event updated
* Event deleted
* Booking impacts seat availability

---

# 8. Real-Time Features

Socket.IO is used for:

* Real-time booking updates
* Seat availability updates
* Event updates
* Notification updates

Benefits:

* Improved user experience
* Reduced polling

---

# 9. Preventing Double Booking & Race Conditions

One of the most critical requirements is preventing multiple users from booking the same seat.

Current approach:

* Atomic database updates
* Unique constraints
* Booking state validation

A booking is allowed only if:

* Seat is not already booked
* Existing booking is not active

This prevents:

* Double booking
* Duplicate requests
* Concurrent reservation conflicts

Future improvements may include:

* Distributed locking
* Optimistic concurrency control
* Seat inventory services

---

# 10. Security

Implemented:

* JWT authentication
* Refresh token flow
* Role-based authorization
* Organization-level access isolation
* Backend validation middleware
* Secure password hashing
* API Gateway authentication layer
* Rate limiting
* Correlation IDs
* Global error handling

---

# 11. Observability

Implemented:

* Centralized logging
* Correlation IDs
* Health check endpoints
* Service-level logging

Future:

* OpenTelemetry
* ELK Stack
* Prometheus
* Grafana
* Distributed tracing

---


# 12. CI/CD

GitHub Actions pipeline includes:

* Linting
* Unit Tests (planned)
* Integration Tests (planned)
* Docker Build
* Docker Image Tagging
* Docker Push (future production setup)
* Automated Docker Compose deployment

---


# 13. Design Decisions & Tradeoffs

## Why Microservices?

The assignment explicitly required a microservices architecture. Services were separated based on business domains to achieve:

* Independent scalability
* Better maintainability
* Clear ownership boundaries
* Fault isolation
* Easier future expansion

Tradeoff:

* Increased operational complexity
* Inter-service communication overhead
* Additional deployment complexity

---

## Why PostgreSQL?

PostgreSQL is used for:

* Users
* Organizations
* Bookings

Reasons:

* Strong ACID guarantees
* Transaction support
* Referential integrity
* Consistency during booking operations
* Mature ecosystem

Booking operations are transactional by nature and require strong consistency guarantees.

---

## Why MongoDB?

MongoDB is used for:

* Audit Logs
* Notification Logs
* Event Activity Logs

Reasons:

* Flexible schema
* High write throughput
* Better suited for append-only workloads
* Easier storage of varying event payloads

Keeping logs separate from transactional data prevents unnecessary growth of relational databases.

---

## Why RabbitMQ?

RabbitMQ is used for:

* Notification processing
* Audit processing
* Background jobs

Reasons:

* Reliable delivery
* Retry support
* Dead Letter Queue support
* Decoupled services
* Asynchronous processing

This prevents customer-facing requests from waiting for notification or audit operations.

---

## Why gRPC?

gRPC is used for service-to-service communication.

Examples:

* Booking Service → Auth Service
* Booking Service → Event Service

Reasons:

* Strong contracts through protobuf definitions
* Faster than JSON-based REST
* Efficient serialization
* Reduced network payload sizes

---

## Why Redis?

Redis is used for:

* Event caching
* Rate limiting

Reasons:

* Extremely low latency
* Suitable for distributed rate limiting
* Reduces database load
* Improves response times

---

# 14. API Documentation

Swagger documentation has been implemented for half of exposed REST APIs.

Documented APIs include:

* Authentication APIs
* Organization APIs
* User Management APIs
* Event APIs
* Booking APIs
* Analytics APIs

Benefits:

* Interactive API exploration
* Easier frontend integration
* Self-documenting APIs
* Faster onboarding for developers

Each service owns and maintains its own API contract.

---

# 15. Testing Strategy

Due to the assignment timeline constraints, comprehensive automated test suites were not completed.

However, the project structure has been designed to support:

* Unit Testing
* Integration Testing
* End-to-End Testing
* gRPC Contract Testing
* Load Testing

Planned Unit Test Coverage:

* Service layer business logic
* Validation middleware
* Authorization middleware
* Utility functions

Planned Integration Test Coverage:

* PostgreSQL interactions
* MongoDB interactions
* RabbitMQ producers and consumers
* Redis caching
* gRPC communication

Planned End-to-End Test Coverage:

* Registration flow
* Login flow
* Event management flow
* Booking flow
* Booking cancellation flow
* Notification flow

Planned Concurrency Tests:

* Duplicate booking requests
* Concurrent seat reservations
* Race condition validation
* Cache invalidation scenarios
* Rate limiting validation

The CI/CD pipeline already includes placeholders for Unit Test and Integration Test stages, making future test automation straightforward.

---

# 16. CI/CD Strategy

A GitHub Actions based CI/CD pipeline has been configured.

Current Stages:

* Linting
* Docker Image Build
* Docker Image Tagging

Planned Stages:

* Unit Tests
* Integration Tests
* Docker Push
* Automated Docker Compose Deployment

Pipeline Optimization:

* Path-based service detection
* Only modified services are rebuilt
* Reduced build times
* Faster deployments

This approach is closer to production environments where rebuilding every microservice on every commit is inefficient.

---

# 17. Assignment Requirements Coverage

| Requirement                 | Status               |
| --------------------------- | -------------------- |
| API Gateway                 | ✅ Implemented        |
| Authentication & JWT        | ✅ Implemented        |
| RBAC                        | ✅ Implemented        |
| Multi-Tenancy               | ✅ Implemented        |
| Event Management            | ✅ Implemented        |
| Seat Booking                | ✅ Implemented        |
| Booking Cancellation        | ✅ Implemented        |
| Race Condition Handling     | ✅ Implemented        |
| Double Booking Prevention   | ✅ Implemented        |
| Redis Caching               | ✅ Implemented        |
| Cache Invalidation          | ✅ Implemented        |
| RabbitMQ                    | ✅ Implemented        |
| Retry Mechanism             | ✅ Implemented        |
| Dead Letter Queue (DLQ)     | ✅ Implemented        |
| Audit Logging               | ✅ Implemented        |
| Notification Processing     | ✅ Implemented        |
| gRPC Communication          | ✅ Implemented        |
| Swagger Documentation       | ✅ Implemented        |
| Docker Setup                | ✅ Implemented        |
| Docker Compose              | ✅ Implemented        |
| Correlation IDs             | ✅ Implemented        |
| Centralized Error Handling  | ✅ Implemented        |
| Input Validation            | ✅ Implemented        |
| Rate Limiting               | ✅ Implemented        |
| Health Checks               | ✅ Implemented        |
| CI/CD Pipeline              | ✅ Implemented        |
| WebSocket Real-Time Updates | ✅ Implemented            |
| Unit Tests                  | ⏳ Planned            |
| Integration Tests           | ⏳ Planned            |
| Production Deployment       | ⏳ Future Enhancement |

---

# 18. Notable Enhancements Beyond Requirements

Additional functionality implemented beyond the core assignment requirements:

* Refresh token authentication flow
* Organization-level user management
* Organization activation/deactivation
* Automatic disabling of organization users when an organization is disabled
* Analytics dashboards for Super Admin and Organization Admin
* Role-aware frontend routing
* Return-to-previous-page flow after token expiration
* Centralized frontend API error handling
* Notification targeting based on organization ownership
* Booking ownership validation
* Event ownership validation
* Immutable audit logging
* Correlation ID tracing across services
* Shared package architecture within the monorepo

Additional frontend-focused enhancements:

* Responsive UI supporting desktop, tablet, and mobile devices.
* Role-based route protection for Super Admin, Organization Admin, and Customer users.
* Reusable component architecture for forms, tables, cards, modals, and dashboards.
* Skeleton loading states to improve perceived performance during API requests.
* Centralized API error handling and response interception.
* Automatic logout and token refresh handling.
* Return-to-previous-page functionality after session expiration and re-authentication.
* Clean and modern dashboard-oriented user interface.
* Consistent design system and shared UI components across pages.
* Loading, empty-state, and error-state handling across major user workflows.
* Frontend route guards preventing unauthorized page access.


# 19. Future Architecture

As traffic grows, the architecture can evolve to:

```text
Internet
    |
Load Balancer
    |
API Gateway Cluster
    |
-------------------------------------------------
|          |          |          |              |
Auth      Event     Booking   Audit     Notification
x3        x3        x5        x2        x2
    |
Redis Cluster
    |
RabbitMQ Cluster
    |
PostgreSQL Primary
    |
Read Replicas
    |
Multi-Region Replicas

MongoDB Replica Set
```

Additional improvements:

* Kubernetes (EKS)
* Auto-scaling
* Read replicas
* Multi-cluster databases
* Sharding by organization
* Dedicated database per organization
* Multi-region deployments
* Email service integration
* QR ticket generation
* Payment gateway integration
* S3-based media storage
* HLS video streaming
* Virtual event support
* Event attendance tracking
* CDN integration
* Blue-Green deployments
* Canary deployments
* Service mesh architecture

Frontend Improvements

* Server-Side Rendering (SSR) using Next.js for improved SEO and performance.
* Static generation for public event pages.
* Advanced code splitting and lazy loading.
* Progressive Web App (PWA) support.
* CDN-based frontend asset delivery.
* Image optimization and responsive media loading.
* Frontend monitoring using tools such as Sentry.
* Offline support for selected user workflows.


Frontend Evolution

* Migration to Next.js for SEO-friendly event discovery pages.
* Public event landing pages optimized for search engines.
* CDN-backed static asset delivery.
* Edge caching for frequently accessed event pages.
* Event recommendation engine based on user activity.
* Personalized dashboards and notification center.


```
```

