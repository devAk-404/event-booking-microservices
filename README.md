# Event Booking Platform

A microservices-based Event Booking Platform built with Node.js, TypeScript, PostgreSQL, MongoDB, Redis, RabbitMQ, gRPC, Docker, and React.

The platform allows users to register, authenticate, create events, book events, and track system activities through dedicated audit and notification services.

---

# Features

## Authentication & Authorization

* User Registration
* User Login
* JWT Authentication
* Refresh Token Support
* Role-Based Access Control (RBAC)
* API Gateway Authentication Middleware

## Event Management

* Create Event
* Update Event
* Delete Event
* List Events
* Event Availability Tracking

## Booking Management

* Create Booking
* Prevent Invalid Bookings
* Booking History
* Booking Validation

## Notifications

* Event-driven Notification Processing
* RabbitMQ Consumer-based Architecture

## Audit Logging

* Centralized Audit Logging Service
* Tracks Booking and Event Activities
* Dedicated MongoDB Storage

## API Gateway

* Single Entry Point
* Request Routing
* Authentication Middleware
* Rate Limiting
* Request Correlation IDs
* Centralized Logging

---

# Architecture

Frontend
↓
API Gateway
↓
-

## | Auth Service | Event Service | Booking Service |

↓
RabbitMQ Event Bus
↓
-

| Notification Service |
| Audit Service |
-----------------

Communication Patterns:

* REST APIs
* gRPC Service-to-Service Communication
* RabbitMQ Event-Driven Messaging

---

# Tech Stack

Backend

* Node.js
* TypeScript
* Express.js
* Prisma ORM

Frontend

* React
* TypeScript
* Vite

Databases

* PostgreSQL
* MongoDB

Infrastructure

* Docker
* Docker Compose
* Redis
* RabbitMQ

Communication

* REST
* gRPC
* RabbitMQ

Documentation

* Swagger/OpenAPI

---

# Microservices

## Auth Service

Responsibilities:

* Authentication
* Authorization
* User Management
* Organization Management
* JWT Token Management
* gRPC User APIs

Port:

3001

---

## Event Service

Responsibilities:

* Event CRUD Operations
* Event Availability
* Event Publishing

Port:

4001

---

## Booking Service

Responsibilities:

* Booking Management
* Booking Validation
* Event Booking Workflow

Port:

5000

---

## Notification Service

Responsibilities:

* RabbitMQ Consumers
* Notification Processing

Port:

4002

---

## Audit Service

Responsibilities:

* Audit Log Processing
* Event Tracking
* Booking Tracking

Port:

4100

---

## API Gateway

Responsibilities:

* Routing
* Authentication
* Rate Limiting
* Request Logging

Port:

3000

---

# Infrastructure Services

## PostgreSQL

Port: 5432

Used By:

* Auth Service
* Booking Service

---

## MongoDB

Port: 27017

Used By:

* Event Service
* Notification Service
* Audit Service

---

## Redis

Port: 6379

Used For:

* Rate Limiting
* Caching

---

## RabbitMQ

Ports:

* 5672
* 15672 (Management UI)

Used For:

* Event Publishing
* Audit Events
* Notification Events

---

# API Documentation

Each service exposes Swagger documentation.

Examples:

http://localhost:3001/api-docs

Additional services expose their own Swagger endpoints.

---

# Running Locally

## Prerequisites

* Docker
* Docker Compose
* Node.js 22+
* npm

---

## Clone Repository

```bash
git clone <repository-url>
cd event-booking-platform
```

## Install Dependencies

```bash
npm install
```

## Build Containers

```bash
docker compose build
```

## Start Platform

```bash
docker compose up -d
```

## View Running Containers

```bash
docker ps
```

## Stop Platform

```bash
docker compose down
```

---

# Database Migrations

Run Prisma migrations for services using PostgreSQL.

Auth Service:

```bash
cd apps/auth-service

npx prisma migrate dev
```

Booking Service:

```bash
cd apps/booking-service

npx prisma migrate dev
```

---

# Docker Services

The platform runs using Docker Compose and provisions:

* PostgreSQL
* MongoDB
* Redis
* RabbitMQ
* Auth Service
* Event Service
* Booking Service
* Notification Service
* Audit Service
* API Gateway
* Frontend

---

# CI/CD Pipeline

Implemented:

* Path-Based Change Detection
* Linting
* Docker Image Build
* Docker Image Tagging
* Docker Image Push

Planned:

* Unit Testing Stage
* Integration Testing Stage
* Automated Deployment Stage

Pipeline only builds and pushes services that are modified.

---

# Assumptions

* Services are independently deployable.
* RabbitMQ is available before consumers start.
* Docker Compose is the primary local development environment.
* JWT tokens are trusted across internal services.
* API Gateway acts as the single public entry point.

---

# Future Improvements

## Reliability & Resilience

- Dead Letter Queues (DLQ) for failed RabbitMQ messages
- Retry mechanisms with exponential backoff
- Circuit breakers for inter-service communication
- Timeout and fallback strategies
- Idempotent event processing
- Distributed transaction handling using Saga patterns

## Scalability

- Horizontal scaling of individual services
- Load balancing across multiple service instances
- Kubernetes (EKS) deployment
- Auto-scaling based on CPU and memory usage
- Service discovery for dynamic service registration
- API Gateway policies offloaded to cloud-native gateways

## Database Improvements

- Read replicas for read-heavy workloads
- Separate read and write database connections
- Database connection pooling optimization
- Multi-cluster database deployment
- Database sharding for large-scale event and booking data
- Multi-tenant database strategies:
  - Shared database, shared schema
  - Shared database, separate schemas
  - Dedicated database per organization
- Cross-region database replication
- Automated backup and disaster recovery

## Messaging Improvements

- RabbitMQ clustering
- Message persistence guarantees
- Event replay capability
- Event versioning
- Outbox pattern for reliable event publishing

## Observability

- OpenTelemetry distributed tracing
- Centralized logging with ELK stack
- Metrics collection using Prometheus
- Grafana dashboards
- Alerting and incident management


## Security

- Secret management using AWS Secrets Manager
- API key rotation
- WAF integration
- mTLS between services
- Fine-grained RBAC

## Deployment

- Production deployment using AWS EKS
- Blue-Green deployments
- Canary deployments
- Infrastructure as Code using Terraform
- Automated rollback strategies

## Performance

- CDN integration for static assets
- Background job processing

---

# Author

Adarsh Kumar

Software Developer | MERN Stack Developer
