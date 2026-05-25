# AutoTrack VMS Backend Workflow Documentation

## Table of Contents
1. [System Architecture Overview](#system-architecture-overview)
2. [Services Description](#services-description)
3. [Request Flow & Workflow](#request-flow--workflow)
4. [Service Communication](#service-communication)
5. [Database Configuration](#database-configuration)
6. [Authentication & Security](#authentication--security)
7. [API Gateway Routing](#api-gateway-routing)
8. [Startup Sequence](#startup-sequence)
9. [Key Technologies](#key-technologies)
10. [Development Ports Reference](#development-ports-reference)

---

## System Architecture Overview

The AutoTrack VMS (Vehicle Management System) backend is built on a **microservices architecture** using Spring Boot, Spring Cloud, and Netflix Eureka. The system follows a distributed architecture with the following key principles:

- **Service-to-Service Communication**: Services communicate asynchronously using OpenFeign clients
- **Service Discovery**: Eureka Server acts as the service registry
- **API Gateway**: Central entry point for all client requests
- **Load Balancing**: Load balancer manages traffic distribution
- **Database**: Shared MySQL database with Hibernate ORM
- **Authentication**: JWT-based authentication for secure access

### High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                       Frontend (Angular)                         │
│                    (http://localhost:4200)                       │
└─────────────────┬───────────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                    API Gateway (Port 8000)                       │
│  - Central routing point                                        │
│  - CORS handling                                                │
│  - JWT token validation (AuthenticationFilter)                  │
│  - Load balancing via Eureka discovery                          │
└──────┬──────────┬──────────┬──────────┬─────────────┬──────────┘
       │          │          │          │             │
       ▼          ▼          ▼          ▼             ▼
   ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐       ┌──────────┐
   │ Auth │  │Inven-│  │Vehicle│  │Service│      │  Eureka  │
   │Service│  │tory  │  │Service│  │Schedul│      │  Server  │
   │(8083)│  │Serv. │  │(8085) │  │ing    │      │ (8761)   │
   │      │  │(8081)│  │       │  │(8082) │      │          │
   └──┬───┘  └──┬───┘  └───┬───┘  └───┬───┘      └──────────┘
      │         │          │          │
      │         │          │          ▼
      │         │          │       ┌──────────────┐
      │         │          │       │Service Record│
      │         │          │       │Invoice Serv. │
      │         │          │       │  (8084)      │
      │         │          │       └──────────────┘
      └─────────┴──────────┴────────────┬──────────┘
                                        │
                                        ▼
                            ┌──────────────────────┐
                            │   MySQL Database     │
                            │  (localhost:3306)    │
                            │   Database: testdb   │
                            └──────────────────────┘
```

---

## Services Description

### 1. **Eureka Service** (Service Discovery)
**Port**: `8761`  
**Service Name**: `eureka-server`

**Purpose**: Central service registry for microservice discovery
- Acts as the "phonebook" for all microservices
- Maintains a registry of all running services
- Enables dynamic service discovery without hardcoding IPs/ports
- Provides health check monitoring

**Key Configuration**:
```properties
server.port=8761
eureka.client.register-with-eureka=false  # Eureka doesn't register with itself
eureka.client.fetch-registry=false
eureka.instance.hostname=localhost
```

**Access**: 
- Dashboard: `http://localhost:8761`
- Displays all registered services and their instances

---

### 2. **API Gateway** (Central Entry Point)
**Port**: `8000`  
**Service Name**: `api-gateway`

**Purpose**: Single entry point for all client requests
- Routes requests to appropriate microservices
- Applies global CORS configuration
- Validates JWT authentication tokens
- Provides load balancing

**Key Features**:
- **CORS Configuration**: Allows requests from `http://localhost:4200`
- **Dynamic Routing**: Routes requests based on path patterns
- **Authentication Filter**: Validates JWT tokens for protected routes
- **Service Discovery Integration**: Uses Eureka to find services

**Route Configuration**:

| Route ID | URI Pattern | Service | Port | Authentication |
|----------|------------|---------|------|---|
| inventory-service | `/api/inventoryservice/**` | inventoryservice | 8081 | Required |
| vehicle-service | `/api/vehicles/**` | vehicleservice | 8085 | Required |
| scheduling-service | `/api/serviceRecord/**`, `/api/servicePartRelation/**` | servicescheduling | 8082 | Required |
| invoice-service | `/api/invoices/**` | invoiceservice | 8084 | Required |
| auth-service-public | `/auth/**` | authservice | 8083 | Not Required |
| auth-service-admin | `/admin/**` | authservice | 8083 | Required |

---

### 3. **Authentication Service** (JWT Auth & User Management)
**Port**: `8083`  
**Service Name**: `authservice`  
**Package**: `jwt-auth`

**Purpose**: User authentication, authorization, and management
- User signup and login
- JWT token generation and validation
- Customer and Service Agent management
- Admin approval workflow for agents

**Key Components**:

#### Controllers:
1. **AuthController** (`/auth`)
   - `POST /auth/signup` - User registration (public)
   - `POST /auth/login` - User login (public)

2. **AdminController** (`/admin`)
   - `GET /admin/pending-agents` - View pending service agents
   - `POST /admin/approve` - Approve service agent registration

3. **InternalController** (`/auth/internal`)
   - `GET /auth/internal/customer/{customerId}` - Get customer details
   - `GET /auth/internal/agent/{agentId}` - Get service agent details

#### Key Services:
- **AuthService**: Handles user authentication, signup/login logic
- **AdminService**: Manages agent approval workflows
- **ServiceAgentService**: Service agent specific operations
- **CustomUserDetailsService**: Spring Security integration

#### Models:
- **User**: Base user entity with username, password, role
- **Customer**: Customer-specific data
- **ServiceAgent**: Service agent data with approval status

**Role-Based Access**:
- `CUSTOMER`: Can register vehicles, view invoices
- `ADMIN`: Can manage service agents
- `SERVICE_AGENT`: Can view service records, create invoices

---

### 4. **Inventory Service** (Spare Parts Management)
**Port**: `8081`  
**Service Name**: `inventoryservice`

**Purpose**: Manage spare parts inventory
- Create and update spare parts
- Query available spare parts
- Track spare part costs and quantities
- Provide parts information to other services

**Key Components**:

#### Controller:
- **SparePartController** (`/api/inventoryservice`)
  - `GET /spare-parts` - Get all spare parts (paginated)
  - `GET /spare-parts/{id}` - Get specific spare part
  - `POST /spare-parts` - Create new spare part (Admin only)
  - `PUT /spare-parts/{id}` - Update spare part

#### Service Layer:
- **SparePartService**: Business logic for spare parts operations

#### Repository:
- **SparePartRepository**: Database access for spare parts

#### Special Features:
- **AOP Logging Aspect**: Logs all controller and service method calls
- **Security Config**: Uses GatewayHeaderFilter for inter-service authentication
- **Exception Handling**: Global exception handler for error responses

**Data Structure**:
```java
SparePart {
  - partId (Long, Primary Key)
  - name (String)
  - cost (Double)
  - quantity (Integer)
  - description (String)
}
```

---

### 5. **Vehicle Service** (Vehicle Registration & Management)
**Port**: `8085`  
**Service Name**: `vehicleservice`

**Purpose**: Manage customer vehicles
- Register new vehicles for customers
- Track vehicle information (VIN, model, year)
- Retrieve customer's vehicles
- Update vehicle details

**Key Components**:

#### Controller:
- **VehicleController** (`/api/vehicles`)
  - `POST /new` - Register new vehicle for customer
  - `GET /customer` - Get vehicles for logged-in customer
  - `GET /{vehicleId}` - Get specific vehicle details
  - `PUT /{vehicleId}` - Update vehicle information

#### Service Layer:
- **VehicleService**: Business logic for vehicle operations

**Key Features**:
- **User Context**: Receives `X-USER-ID` header from API Gateway to identify customer
- **Vehicle Registration**: Allows customers to register their vehicles
- **Exception Handling**: Comprehensive error handling

**Data Structure**:
```java
Vehicle {
  - vehicleId (Long, Primary Key)
  - customerId (Long, Foreign Key)
  - vin (String, Unique)
  - model (String)
  - year (Integer)
  - status (String)
  - registrationDate (LocalDateTime)
}
```

---

### 6. **Service Scheduling Service** (Service Records & Parts)
**Port**: `8082`  
**Service Name**: `servicescheduling`

**Purpose**: Manage service records and service-to-parts relationships
- Create and schedule service records
- Track which parts are used in each service
- Manage service status workflow
- Provide service details to invoice generation

**Key Components**:

#### Controllers:
1. **ServiceRecordController** (`/api/serviceRecord`)
   - `POST` - Create new service record
   - `GET` - Get all service records
   - `GET /{id}` - Get service record details
   - `PUT /{id}` - Update service record
   - `DELETE /{id}` - Delete service record

2. **ServicePartRelationController** (`/api/servicePartRelation`)
   - `POST` - Link parts to service records
   - `GET` - Get parts used in a service
   - `DELETE` - Remove parts from service

#### Services:
- **ServiceRecordService**: Handles service record CRUD operations
- **ServicePartRelationService**: Manages service-to-parts associations

#### Feign Clients (Service-to-Service Communication):
- **AuthClient**: Validates customer and agent information
- **VehicleClient**: Retrieves vehicle details
- **InventoryClient**: Gets spare part information

**Data Structures**:
```java
ServiceRecord {
  - serviceId (Long, Primary Key)
  - vehicleId (Long)
  - customerId (Long)
  - serviceType (String)
  - status (String) // PENDING, IN_PROGRESS, COMPLETED
  - scheduledDate (LocalDateTime)
  - completionDate (LocalDateTime)
}

ServicePartRelation {
  - relationId (Long, Primary Key)
  - serviceId (Long, Foreign Key)
  - partId (Long)
  - quantityUsed (Integer)
}
```

---

### 7. **Invoice Service** (Billing & Invoicing)
**Port**: `8084`  
**Service Name**: `invoiceservice`

**Purpose**: Generate and manage invoices for completed services
- Generate invoices for service records
- Calculate labor fees based on service type
- Aggregate spare parts costs
- Track payment status
- Provide invoice details to customers

**Key Components**:

#### Controller:
- **InvoiceController** (`/api/invoices`)
  - `GET` - Get all invoices
  - `GET /{id}` - Get specific invoice
  - `POST /generate` - Generate invoice for a service
  - `PUT /{id}/payment-status` - Update payment status
  - `GET /bulk-spareparts` - Bulk fetch spare parts

#### Service Layer:
- **InvoiceService**: Handles invoice generation and management

#### Feign Clients:
- **ServiceRecordClient**: Fetches service record details
- **SparePartClient**: Retrieves spare part information
- **ServicePartRelationClient**: Gets parts used in service

**Invoice Generation Process**:

```
1. Customer completes service ──────┐
                                    │
2. Service status changes to ─────┐ │
   COMPLETED                      │ │
                                  ▼ ▼
3. Invoice Service receives ──┐  Request to
   POST /api/invoices/generate│  generate invoice
                              │
4. Fetch Service Details ─────┤──► Service Scheduling Service
                              │
5. Fetch Parts Used ──────────┤──► Service Scheduling Service
                              │
6. Fetch Part Costs ──────────┤──► Inventory Service
                              │
7. Calculate Fees:            │
   - Labor Fee = Service Type │
   - Parts Cost = Sum of      │
     (Part Cost × Qty)        │
   - Total = Labor + Parts    │
                              │
8. Create Invoice Entity ─────┼──► Database
                              │
9. Return Invoice DTO ────────┘──► Client
   (with line items)
```

**Labor Fee Calculation** (Example):
```
Service Type → Labor Fee
Brake Replacement → $200
Oil Change → $50
Transmission Repair → $500
etc.
```

**Data Structures**:
```java
Invoice {
  - invoiceId (Long, Primary Key)
  - serviceId (Long)
  - amount (Double)
  - paymentStatus (String) // UNPAID, PAID, PENDING
  - createdDate (LocalDateTime)
}

InvoiceLineItemDTO {
  - partId (Long)
  - partName (String)
  - quantity (Integer)
  - unitCost (Double)
  - subtotal (Double)
}
```

---

## Request Flow & Workflow

### Workflow 1: User Registration & Login

```
┌─────────────────────────────────────────────────────────────────┐
│ STEP 1: User Signup                                             │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                 Frontend sends
              POST /auth/signup
             (username, password,
                      role)
                           │
                           ▼
              ┌────────────────────────┐
              │   API Gateway (8000)   │ ◄─── No Auth Filter
              │  Routes to /auth/**    │      (Public endpoint)
              └────────────┬───────────┘
                           │
                           ▼
              ┌────────────────────────────┐
              │ AuthService (8083)         │
              │ AuthController.signup()    │
              └────────────┬───────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        ▼                  ▼                  ▼
    ┌────────┐        ┌────────┐        ┌──────────┐
    │ Create │        │ Create │        │ Encode   │
    │ User   │        │Customer│        │Password  │
    │Entity  │        │/Agent  │        │(BCrypt)  │
    └────────┘        └────────┘        └──────────┘
        │                  │                  │
        └──────────────────┼──────────────────┘
                           │
                           ▼
                ┌────────────────────┐
                │   Database (MySQL) │
                │   Save to DB       │
                └────────────┬───────┘
                             │
                             ▼
                    ┌────────────────┐
                    │ Return Success │
                    │ Message        │
                    └────────┬───────┘
                             │
                             ▼
                    ┌────────────────┐
                    │  Frontend      │
                    │  User Created  │
                    └────────────────┘
```

```
┌─────────────────────────────────────────────────────────────────┐
│ STEP 2: User Login                                              │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                 Frontend sends
              POST /auth/login
             (username, password)
                           │
                           ▼
              ┌────────────────────────┐
              │   API Gateway (8000)   │ ◄─── No Auth Filter
              │  Routes to /auth/**    │      (Public endpoint)
              └────────────┬───────────┘
                           │
                           ▼
              ┌────────────────────────────┐
              │ AuthService (8083)         │
              │ AuthController.login()     │
              └────────────┬───────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        ▼                  ▼                  ▼
    ┌────────────┐   ┌──────────┐   ┌────────────────┐
    │ Fetch User │   │Authenticate│ │ Generate JWT   │
    │ from DB    │   │ via Spring │ │ Token          │
    │            │   │ Security   │ │ (with claims)  │
    └────────────┘   └──────────┘   └────────────────┘
        │                  │                  │
        └──────────────────┼──────────────────┘
                           │
                           ▼
                ┌────────────────────┐
                │   Create Login     │
                │   Response DTO     │
                │ (token, userId,    │
                │  role, etc.)       │
                └────────────┬───────┘
                             │
                             ▼
                    ┌────────────────┐
                    │  Return to     │
                    │  Frontend      │
                    └────────┬───────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │  Frontend Stores │
                    │  JWT Token       │
                    │  (localStorage)  │
                    └──────────────────┘
```

**JWT Token Structure**:
```
Header: {
  "alg": "HS256",
  "typ": "JWT"
}

Payload: {
  "userId": 1,
  "username": "john_doe",
  "role": "CUSTOMER",
  "iat": 1716468000,
  "exp": 1716554400
}

Signature: HMACSHA256(
  base64(header) + "." + base64(payload),
  "ce0c009ceb2f3aaeee297a862ba4ebb67b62e6dd896ee993206acc53ee7d1b67"
)
```

---

### Workflow 2: Vehicle Registration

```
┌──────────────────────────────────────────────────────────────────┐
│ Customer Registers a New Vehicle                                 │
└───────────────────────┬────────────────────────────────────────┘
                        │
            Frontend sends
         POST /api/vehicles/new
       (with JWT token in header)
     (vehicleData: vin, model, year)
                        │
                        ▼
        ┌──────────────────────────────┐
        │    API Gateway (8000)        │
        │ AuthenticationFilter:        │
        │ - Extract JWT from header   │
        │ - Validate token signature  │
        │ - Extract user claims       │
        │ - Add X-USER-ID header      │
        └────────────┬─────────────────┘
                     │
                     ▼
        ┌──────────────────────────────┐
        │  Route to vehicleservice     │
        │  (lb://vehicleservice)       │
        └────────────┬─────────────────┘
                     │
                     ▼
        ┌──────────────────────────────┐
        │  VehicleController (8085)    │
        │  registerVehicle()           │
        │  @RequestHeader X-USER-ID    │
        └────────────┬─────────────────┘
                     │
        ┌────────────┴────────────┐
        │                         │
        ▼                         ▼
    ┌─────────┐         ┌──────────────┐
    │Validate │         │Create Vehicle│
    │Vehicle  │         │Entity        │
    │Data     │         │              │
    └─────────┘         └──────┬───────┘
        │                      │
        └──────────┬───────────┘
                   │
                   ▼
        ┌──────────────────────────────┐
        │   Save to Database           │
        │ (vehicle linked to customer) │
        └────────────┬─────────────────┘
                     │
                     ▼
        ┌──────────────────────────────┐
        │  Return VehicleDTO           │
        │  (with vehicleId)            │
        └────────────┬─────────────────┘
                     │
                     ▼
        ┌──────────────────────────────┐
        │  Frontend receives response  │
        │  Vehicle registered          │
        └──────────────────────────────┘
```

---

### Workflow 3: Service Scheduling & Invoice Generation

```
┌──────────────────────────────────────────────────────────────────┐
│ STEP 1: Schedule Service Record                                  │
└──────────────────────┬───────────────────────────────────────────┘
                       │
         Frontend sends
    POST /api/serviceRecord
      (with JWT token)
   (serviceType, vehicleId,
      scheduledDate)
                       │
                       ▼
          ┌────────────────────────────┐
          │   API Gateway (8000)       │
          │   Validates JWT token     │
          └────────────┬───────────────┘
                       │
                       ▼
       ┌───────────────────────────────────┐
       │ ServiceRecordController (8082)    │
       │ createServiceRecord()             │
       └────────────┬──────────────────────┘
                    │
       ┌────────────┴─────────────┐
       │                          │
       ▼                          ▼
   ┌─────────┐          ┌──────────────┐
   │Validate │          │Create Service│
   │Request  │          │Record Entity │
   └─────────┘          │(status:      │
                        │PENDING)      │
                        └──────┬───────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │ Save to Database     │
                    │ (serviceId issued)   │
                    └────────────┬─────────┘
                                 │
                                 ▼
                    ┌──────────────────────┐
                    │ Return ServiceDTO    │
                    │ (with serviceId)     │
                    └────────────┬─────────┘
                                 │
                                 ▼
                    ┌──────────────────────┐
                    │ Frontend displays    │
                    │ service scheduled    │
                    └──────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│ STEP 2: Link Parts to Service                                    │
└──────────────────────┬───────────────────────────────────────────┘
                       │
         Frontend sends
  POST /api/servicePartRelation
    (serviceId, [parts with qty])
                       │
                       ▼
       ┌───────────────────────────────────┐
       │ ServicePartRelationController(8082)│
       │ linkPartsToService()              │
       └────────────┬──────────────────────┘
                    │
       ┌────────────┴─────────────┐
       │                          │
       ▼                          ▼
   ┌──────────────┐      ┌──────────────────┐
   │Validate      │      │For each part:    │
   │ServiceId &   │      │- Create relation │
   │PartIds       │      │- Save quantity   │
   └──────────────┘      └────────────────┘
                                 │
                                 ▼
                    ┌──────────────────────┐
                    │ Save all relations   │
                    │ to Database          │
                    └────────────┬─────────┘
                                 │
                                 ▼
                    ┌──────────────────────┐
                    │ Return success       │
                    │ message              │
                    └──────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│ STEP 3: Complete Service (Update Status)                         │
└──────────────────────┬───────────────────────────────────────────┘
                       │
         Technician sends
   PUT /api/serviceRecord/{id}
    (status: "COMPLETED")
                       │
                       ▼
       ┌───────────────────────────────────┐
       │ ServiceRecordController (8082)    │
       │ updateServiceRecord()             │
       └────────────┬──────────────────────┘
                    │
                    ▼
          ┌──────────────────────┐
          │Update status to:     │
          │COMPLETED             │
          │Set completionDate    │
          └────────────┬─────────┘
                       │
                       ▼
          ┌──────────────────────┐
          │Save to Database      │
          └────────────┬─────────┘
                       │
                       ▼
          ┌──────────────────────┐
          │Return updated entity │
          └──────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│ STEP 4: Generate Invoice (Automatic or Manual)                   │
└──────────────────────┬───────────────────────────────────────────┘
                       │
         Frontend/System sends
  POST /api/invoices/generate
    (serviceId)
                       │
                       ▼
       ┌────────────────────────────────┐
       │   API Gateway (8000)           │
       │   Validates JWT token         │
       └────────────┬───────────────────┘
                    │
                    ▼
       ┌─────────────────────────────────────┐
       │ InvoiceController (8084)            │
       │ generateInvoice(serviceId)          │
       └────────────┬──────────────────────┘
                    │
        ┌───────────┴──────────────┐
        │                          │
        ▼                          ▼
  ┌──────────────┐      ┌──────────────────────┐
  │Validate      │      │Check if service     │
  │serviceId     │      │status = COMPLETED   │
  └──────────────┘      └──────────────────────┘
        │                          │
        └──────────┬───────────────┘
                   │
                   ▼
       ┌────────────────────────────────┐
       │ Feign Call to Service Scheduling│
       │ ServiceRecordClient             │
       │ getServiceDetails(serviceId)    │
       └────────────┬───────────────────┘
                    │
                    ▼ Service Details Retrieved
       ┌────────────────────────────────┐
       │ Feign Call to Service Scheduling│
       │ ServicePartRelationClient       │
       │ getPartsUsed(serviceId)         │
       └────────────┬───────────────────┘
                    │
                    ▼ Parts List Retrieved
       ┌────────────────────────────────┐
       │ Feign Call to Inventory Service │
       │ SparePartClient                 │
       │ getSpareParts([partIds])        │
       └────────────┬───────────────────┘
                    │
                    ▼ Part Costs Retrieved
       ┌────────────────────────────────┐
       │ Calculate:                      │
       │ - laborFee (by service type)    │
       │ - partsCost (sum of qty * cost) │
       │ - totalAmount                   │
       │ - Create LineItems              │
       └────────────┬───────────────────┘
                    │
                    ▼
       ┌────────────────────────────────┐
       │ Create Invoice Entity           │
       │ - Set amount (total)            │
       │ - Set paymentStatus: UNPAID     │
       │ - Set serviceId                 │
       │ - Save to Database              │
       └────────────┬───────────────────┘
                    │
                    ▼
       ┌────────────────────────────────┐
       │ Build InvoiceDTO with:          │
       │ - Invoice details               │
       │ - Service info                  │
       │ - Vehicle info                  │
       │ - Customer info                 │
       │ - LineItems (parts used)        │
       └────────────┬───────────────────┘
                    │
                    ▼
       ┌────────────────────────────────┐
       │ Return InvoiceDTO to Frontend   │
       │ (Ready for customer to pay)     │
       └────────────────────────────────┘
```

**Example Invoice Calculation**:
```
Service Type: Brake Replacement
Labor Fee: $200

Parts Used:
- Brake Pads (qty 2) @ $50 each = $100
- Brake Fluid (qty 1) @ $25 = $25
- Disc Rotor (qty 2) @ $80 each = $160

Total Parts Cost: $285
Total Amount: $200 (labor) + $285 (parts) = $485

Invoice LineItems:
[
  {partId: 1, name: "Brake Pads", qty: 2, cost: $50, subtotal: $100},
  {partId: 2, name: "Brake Fluid", qty: 1, cost: $25, subtotal: $25},
  {partId: 3, name: "Disc Rotor", qty: 2, cost: $80, subtotal: $160}
]
```

---

## Service Communication

### Feign Client Architecture

Services communicate with each other using **OpenFeign**, a declarative REST client. This enables clean, interface-based service-to-service communication.

#### 1. **Service Scheduling Service Clients**

**InventoryClient** (inventoryservice)
```java
@FeignClient(name = "inventoryservice", path = "/api/inventoryservice")
public interface InventoryClient {
    @GetMapping("/spare-parts")
    List<SparePartDTO> getSpareParts(@RequestParam("ids") List<Long> ids);
}
```
- Fetches spare part information (name, cost)
- Called when creating service records or generating invoices

**VehicleClient** (vehicleservice)
```java
@FeignClient(name = "vehicleservice")
public interface VehicleClient {
    @GetMapping("/api/vehicles/{vehicleId}")
    VehicleDTO getVehicleById(@PathVariable Long vehicleId);
}
```
- Retrieves vehicle details
- Called when fetching service record details

**AuthClient** (authservice)
```java
@FeignClient(name = "authservice")
public interface AuthClient {
    @GetMapping("/auth/internal/customer/{customerId}")
    CustomerResponseDTO getCustomer(@PathVariable Long customerId);
}
```
- Validates customer information
- Called during service record operations

#### 2. **Invoice Service Clients**

**ServiceRecordClient** (servicescheduling)
```java
@FeignClient(name = "servicescheduling")
public interface ServiceRecordClient {
    @GetMapping("/api/serviceRecord/{id}")
    ServiceFullDetailsDTO getServiceDetails(@PathVariable Long id);
}
```
- Fetches complete service record details
- Called during invoice generation

**ServicePartRelationClient** (servicescheduling)
```java
@FeignClient(name = "servicescheduling")
public interface ServicePartRelationClient {
    @GetMapping("/api/servicePartRelation/service/{serviceId}")
    List<PartsDTO> getPartsUsed(@PathVariable Long serviceId);
}
```
- Gets list of parts used in a service
- Called during invoice generation

**SparePartClient** (inventoryservice)
```java
@FeignClient(name = "inventoryservice")
public interface SparePartClient {
    @GetMapping("/api/inventoryservice/spare-parts")
    List<SparePartDTO> getSpareParts(@RequestParam("ids") List<Long> partIds);
}
```
- Bulk fetch spare part costs
- Called during invoice line item creation

### Service Discovery Flow

```
1. Service Startup:
   ┌──────────────────────────────┐
   │ Service (e.g., Invoice Svc)  │
   │ @SpringBootApplication       │
   │ @EnableDiscoveryClient       │
   └───────────┬──────────────────┘
               │
               ▼
   ┌──────────────────────────────┐
   │ Read application.properties  │
   │ - spring.application.name    │
   │ - eureka.client.service-url  │
   └───────────┬──────────────────┘
               │
               ▼
   ┌──────────────────────────────┐
   │ Register with Eureka Server  │
   │ POST /eureka/apps/INVOICSERV │
   │ Sending: host, port, metadata│
   └───────────┬──────────────────┘
               │
               ▼
   ┌──────────────────────────────┐
   │ Eureka stores instance info  │
   │ Sets heartbeat every 30 sec  │
   └──────────────────────────────┘

2. Feign Client Call:
   ┌──────────────────────────────┐
   │ serviceRecordClient           │
   │ .getServiceDetails(123)       │
   └───────────┬──────────────────┘
               │
               ▼
   ┌──────────────────────────────┐
   │ Feign looks up service name  │
   │ "servicescheduling" in cache │
   └───────────┬──────────────────┘
               │
         ┌─────┴──────────┐
         │ Found in cache?│
         └─────┬──────┬──┘
             Yes│     │No
               ▼      ▼
        ┌────────┐ ┌──────────────────┐
        │ Use    │ │Query Eureka API  │
        │cached  │ │GET /apps/...     │
        │addr   │ │ to fetch latest  │
        └────────┘ └────────┬─────────┘
                           │
                           ▼
        ┌──────────────────────────┐
        │ Eureka returns list of  │
        │ available instances     │
        └────────────┬────────────┘
                     │
                     ▼
        ┌──────────────────────────┐
        │ Load Balancer selects   │
        │ one instance (round-    │
        │ robin by default)       │
        └────────────┬────────────┘
                     │
                     ▼
        ┌──────────────────────────┐
        │ Make HTTP call to:       │
        │ http://localhost:8082... │
        └────────────┬────────────┘
                     │
                     ▼
        ┌──────────────────────────┐
        │ Return response to client│
        │ Cache updated            │
        └──────────────────────────┘

3. Health Monitoring:
   ┌──────────────────────────────┐
   │ Every 30 seconds:            │
   │ Service sends heartbeat      │
   └────────────┬─────────────────┘
                │
                ▼
   ┌──────────────────────────────┐
   │ Eureka updates last heartbeat│
   │ time                         │
   └────────────┬─────────────────┘
                │
                ▼
   If no heartbeat > 90 seconds:
   ┌──────────────────────────────┐
   │ Eureka marks instance as     │
   │ DOWN                         │
   │ Removes from service list    │
   └──────────────────────────────┘
```

---

## Database Configuration

### Database Setup

**Database Engine**: MySQL  
**Database Name**: `testdb`  
**Default Location**: `localhost:3306`  
**Default Credentials**: 
- Username: `root`
- Password: `root`

### Connection String (All Services)
```
jdbc:mysql://localhost:3306/testdb?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true
```

### Key Hibernate Settings (All Services)

```properties
# JPA/Hibernate Configuration
spring.jpa.hibernate.ddl-auto=update
  # Automatically creates/updates tables based on entities

spring.jpa.show-sql=true
  # Logs all SQL queries to console (helpful for debugging)

spring.jpa.properties.hibernate.format_sql=true
  # Formats SQL for readability

spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect
  # MySQL-specific SQL generation
```

### Database Schema

#### User Management (AuthService)
```sql
-- Users table (Base user entity)
CREATE TABLE user (
    user_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_name VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL, -- CUSTOMER, SERVICE_AGENT, ADMIN
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Customers table
CREATE TABLE customer (
    customer_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT UNIQUE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(20),
    address VARCHAR(500),
    FOREIGN KEY (user_id) REFERENCES user(user_id)
);

-- Service Agents table
CREATE TABLE service_agent (
    agent_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT UNIQUE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(20),
    specialization VARCHAR(255),
    approval_status VARCHAR(50), -- PENDING, APPROVED, REJECTED
    FOREIGN KEY (user_id) REFERENCES user(user_id)
);
```

#### Vehicle Management (VehicleService)
```sql
CREATE TABLE vehicle (
    vehicle_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    customer_id BIGINT NOT NULL,
    vin VARCHAR(17) UNIQUE NOT NULL,
    model VARCHAR(100) NOT NULL,
    year INT NOT NULL,
    status VARCHAR(50), -- ACTIVE, INACTIVE, IN_SERVICE
    registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customer(customer_id)
);
```

#### Inventory Management (InventoryService)
```sql
CREATE TABLE spare_part (
    part_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    cost DOUBLE NOT NULL,
    quantity INT NOT NULL,
    description VARCHAR(500),
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_date TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### Service Records (ServiceSchedulingService)
```sql
CREATE TABLE service_record (
    service_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    vehicle_id BIGINT NOT NULL,
    customer_id BIGINT NOT NULL,
    service_type VARCHAR(100) NOT NULL,
    status VARCHAR(50) NOT NULL, -- PENDING, IN_PROGRESS, COMPLETED
    scheduled_date TIMESTAMP NOT NULL,
    completion_date TIMESTAMP,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES vehicle(vehicle_id),
    FOREIGN KEY (customer_id) REFERENCES customer(customer_id)
);

CREATE TABLE service_part_relation (
    relation_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    service_id BIGINT NOT NULL,
    part_id BIGINT NOT NULL,
    quantity_used INT NOT NULL,
    FOREIGN KEY (service_id) REFERENCES service_record(service_id),
    UNIQUE KEY unique_service_part (service_id, part_id)
);
```

#### Invoicing (InvoiceService)
```sql
CREATE TABLE invoice (
    invoice_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    service_id BIGINT NOT NULL,
    amount DOUBLE NOT NULL,
    payment_status VARCHAR(50), -- UNPAID, PAID, PENDING
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (service_id) REFERENCES service_record(service_id)
);
```

---

## Authentication & Security

### JWT Token Management

#### Secret Key
```
ce0c009ceb2f3aaeee297a862ba4ebb67b62e6dd896ee993206acc53ee7d1b67
```
(Located in API Gateway's `AuthenticationFilter` and Auth Service's `JwtUtil`)

#### Token Encoding (HS256)
```java
// Creating a token
Token = HMACSHA256(
  base64(header) + "." + base64(payload),
  SECRET_KEY
)
```

#### Token Claims (Payload)
```json
{
  "sub": "john_doe",          // Username
  "userId": 1,                // User ID
  "role": "CUSTOMER",         // User role
  "iat": 1716468000,          // Issued at
  "exp": 1716554400           // Expiration (24 hours later)
}
```

### Authentication Flow

#### 1. Token Generation (Login)
```java
// AuthService.login()
String token = Jwts.builder()
    .setSubject(username)
    .claim("userId", user.getUserId())
    .claim("role", user.getRole())
    .setIssuedAt(new Date())
    .setExpiration(new Date(System.currentTimeMillis() + 86400000)) // 24 hours
    .signWith(Keys.hmacShaKeyFor(SECRET_KEY.getBytes()), SignatureAlgorithm.HS256)
    .compact();
```

#### 2. Token Validation (API Gateway)
```java
// AuthenticationFilter.apply()
String token = authHeader.replace("Bearer ", "");
Claims claims = Jwts.parserBuilder()
    .setSigningKey(Keys.hmacShaKeyFor(SECRET_KEY.getBytes()))
    .build()
    .parseClaimsJws(token)
    .getBody();

// Extract claims
Long userId = claims.get("userId", Long.class);
String role = claims.get("role", String.class);

// Add to request headers for downstream services
exchange.getRequest().mutate()
    .header("X-USER-ID", userId.toString())
    .header("X-USER-ROLE", role)
    .build();
```

### Security Configuration

#### API Gateway Security
```yaml
# Gateway Routes with Authentication
globalcors:
  allowedOrigins: ["http://localhost:4200"]
  allowedMethods: [GET, POST, PUT, DELETE, PATCH]
  allowedHeaders: ["*"]
  allowCredentials: true

routes:
  # Public endpoints (no AuthenticationFilter)
  - /auth/signup
  - /auth/login
  
  # Protected endpoints (AuthenticationFilter applies)
  - /api/inventoryservice/**  (AuthenticationFilter)
  - /api/vehicles/**          (AuthenticationFilter)
  - /api/serviceRecord/**     (AuthenticationFilter)
  - /api/invoices/**          (AuthenticationFilter)
  - /admin/**                 (AuthenticationFilter)
```

#### Service-Level Security

**Inventory Service**:
```java
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {
    // Uses GatewayHeaderFilter to validate X-USER-ID headers
    // Stateless session management (STATELESS)
    // Permits all requests after header validation
}
```

**Authorization via Headers**:
Each microservice receives user context via headers from API Gateway:
- `X-USER-ID`: Current user ID
- `X-USER-ROLE`: Current user role

Services can use these headers to:
- Filter data by user
- Validate authorization
- Track audit logs

### Role-Based Access Control

```
CUSTOMER Role:
├── Can register vehicles
├── Can view own vehicles
├── Can view own service records
├── Can view own invoices
└── Can update own profile

SERVICE_AGENT Role:
├── Can view assigned service records
├── Can update service status
├── Can add parts to services
├── Can view inventory
└── Cannot approve other agents

ADMIN Role:
├── Can manage all users
├── Can approve service agents
├── Can view all data
├── Can manage inventory
└── Can generate reports
```

---

## API Gateway Routing

### Gateway Architecture

```
Client Request
    │
    ▼
┌──────────────────────────────┐
│   API Gateway (8000)         │
│                              │
│ 1. Global CORS Handler       │ ◄─── Check origin, methods
│ 2. AuthenticationFilter      │ ◄─── Validate JWT
│ 3. Route Matcher             │ ◄─── Match path patterns
│ 4. Load Balancer             │ ◄─── Select instance
│ 5. Forward Request           │ ◄─── Send to service
│                              │
└──────────────────────────────┘
    │
    ├──► /api/inventoryservice/** ─► inventoryservice:8081
    ├──► /api/vehicles/**          ─► vehicleservice:8085
    ├──► /api/serviceRecord/**     ─► servicescheduling:8082
    ├──► /api/invoices/**          ─► invoiceservice:8084
    ├──► /auth/**                  ─► authservice:8083
    └──► /admin/**                 ─► authservice:8083
```

### Route Details

| Path Pattern | Service | Port | Filter | Description |
|---|---|---|---|---|
| `/api/inventoryservice/**` | inventoryservice | 8081 | AuthenticationFilter | Spare parts management |
| `/api/vehicles/**` | vehicleservice | 8085 | AuthenticationFilter | Vehicle registration |
| `/api/serviceRecord/**` | servicescheduling | 8082 | AuthenticationFilter | Service scheduling |
| `/api/servicePartRelation/**` | servicescheduling | 8082 | AuthenticationFilter | Service-parts mapping |
| `/api/invoices/**` | invoiceservice | 8084 | AuthenticationFilter | Invoice management |
| `/auth/signup` | authservice | 8083 | None | Public signup |
| `/auth/login` | authservice | 8083 | None | Public login |
| `/admin/**` | authservice | 8083 | AuthenticationFilter | Admin operations |

### AuthenticationFilter Logic

```
1. Check if request has Authorization header
   ├─ If NO header:
   │   └─ Check if route is PUBLIC
   │      ├─ If PUBLIC: Allow request
   │      └─ If PROTECTED: Return 401 Unauthorized
   │
   └─ If YES header:
       └─ Extract token from "Bearer <token>"
           └─ Validate token signature
               ├─ If INVALID: Return 401
               │
               └─ If VALID:
                   ├─ Extract userId from claims
                   ├─ Extract role from claims
                   ├─ Add X-USER-ID header
                   ├─ Add X-USER-ROLE header
                   └─ Forward to service
```

### Load Balancing

The API Gateway uses **Spring Cloud LoadBalancer** with Eureka:

```
Multiple Instances of Same Service:
┌─────────────────────────────────────────┐
│ Request: /api/inventoryservice/parts    │
└────────────┬──────────────────────────────┘
             │
             ▼
     ┌──────────────────┐
     │ LoadBalancer:    │
     │ Find service     │
     │ "inventoryservice"
     └────────┬─────────┘
              │
              ▼
     Query Eureka Registry:
     inventoryservice instances:
     ┌─────────────────────────┐
     │ Instance 1: 8081/hc     │
     │ Instance 2: 8081/hc     │
     │ Instance 3: 8081/hc     │
     └────────────┬────────────┘
                  │
                  ▼
     ┌──────────────────────────┐
     │ Select via round-robin   │
     │ (default algorithm)      │
     └────────┬─────────────────┘
              │
    ┌─────────┼─────────┐
    │         │         │
    ▼         ▼         ▼
 Request: Instance 1 (8081)
 Response: Returns data
```

---

## Startup Sequence

### Critical Startup Order

```
1. START EUREKA SERVER (CRITICAL FIRST)
   ┌──────────────────────────────────────┐
   │ cd eurekaservice                     │
   │ mvn spring-boot:run                  │
   │                                      │
   │ Wait for: "Started EurekaService..." │
   │ Check: http://localhost:8761         │
   └──────────────────────────────────────┘
   
   ⏱️  Wait 5-10 seconds for Eureka to fully initialize

2. START API GATEWAY
   ┌──────────────────────────────────────┐
   │ cd api-gateway                       │
   │ mvn spring-boot:run                  │
   │                                      │
   │ Wait for: "Started ApiGatewayApp..." │
   │ Check: http://localhost:8000         │
   └──────────────────────────────────────┘

3. START MICROSERVICES (ANY ORDER)
   ┌──────────────────────────────────────┐
   │ Auth Service (jwt-auth)              │
   │ cd jwt-auth                          │
   │ mvn spring-boot:run                  │
   │ Port: 8083                           │
   └──────────────────────────────────────┘
   
   ┌──────────────────────────────────────┐
   │ Inventory Service                    │
   │ cd inventoryservice                  │
   │ mvn spring-boot:run                  │
   │ Port: 8081                           │
   └──────────────────────────────────────┘
   
   ┌──────────────────────────────────────┐
   │ Service Scheduling Service           │
   │ cd servicerelation-service           │
   │ mvn spring-boot:run                  │
   │ Port: 8082                           │
   └──────────────────────────────────────┘
   
   ┌──────────────────────────────────────┐
   │ Vehicle Service                      │
   │ cd vehicleservice                    │
   │ mvn spring-boot:run                  │
   │ Port: 8085                           │
   └──────────────────────────────────────┘
   
   ┌──────────────────────────────────────┐
   │ Invoice Service                      │
   │ cd invoiceservice                    │
   │ mvn spring-boot:run                  │
   │ Port: 8084                           │
   └──────────────────────────────────────┘

4. VERIFY EUREKA DASHBOARD
   ┌──────────────────────────────────────┐
   │ Visit: http://localhost:8761         │
   │                                      │
   │ Should show:                         │
   │ ✓ api-gateway (8000)                 │
   │ ✓ authservice (8083)                 │
   │ ✓ inventoryservice (8081)            │
   │ ✓ servicescheduling (8082)           │
   │ ✓ vehicleservice (8085)              │
   │ ✓ invoiceservice (8084)              │
   │                                      │
   │ Status: All should be UP (green)     │
   └──────────────────────────────────────┘

5. VERIFY API GATEWAY HEALTH
   ┌──────────────────────────────────────┐
   │ Test Gateway Routes:                 │
   │ GET http://localhost:8000/auth/...   │
   │     (should return 200 for public)   │
   │                                      │
   │ POST http://localhost:8000/auth/     │
   │      login (with credentials)        │
   │     (should return JWT token)        │
   └──────────────────────────────────────┘

6. VERIFY MYSQL DATABASE
   ┌──────────────────────────────────────┐
   │ Check MySQL Server:                  │
   │ - Connection: localhost:3306         │
   │ - Database: testdb                   │
   │ - Tables should be created           │
   │   automatically                      │
   │                                      │
   │ mysql -u root -p < testdb            │
   │ SHOW TABLES;                         │
   └──────────────────────────────────────┘

```

### Startup Checklist

**Before Starting Services**:
- [ ] MySQL Server is running
- [ ] Database `testdb` exists (auto-created if not)
- [ ] No port conflicts (8000, 8081-8085, 8761)
- [ ] All Maven dependencies downloaded (`mvn clean install`)

**After Starting Services**:
- [ ] Eureka Dashboard shows all 6 services as UP
- [ ] Check service logs for "Started ApplicationName" message
- [ ] No "Connection refused" errors in logs
- [ ] Gateway can route requests to services

**Common Startup Issues**:

| Issue | Cause | Solution |
|---|---|---|
| Port already in use | Another service on same port | Kill existing process or change port |
| Eureka Dashboard empty | Services not registered | Check Eureka logs, ensure services started after Eureka |
| Database connection error | MySQL not running | Start MySQL: `mysqld --console` |
| "service not found" in logs | Service-to-service call before discovery | Wait a few seconds before making calls |

---

## Key Technologies

### Framework & Core
- **Spring Boot** 3.5.13 - Application framework
- **Spring Cloud** 2025.0.2 - Distributed systems support
- **Java 21** - Programming language

### Cloud & Service Orchestration
- **Spring Cloud Netflix Eureka** - Service discovery
- **Spring Cloud Gateway** - API gateway/routing
- **Spring Cloud LoadBalancer** - Load balancing
- **OpenFeign** - Declarative HTTP client for service-to-service communication

### Database & ORM
- **MySQL 8.x** - Relational database
- **Hibernate** - Object-Relational Mapping (ORM)
- **Spring Data JPA** - Data access layer
- **Flyway** (optional) - Database migrations

### Security & Authentication
- **Spring Security** - Authentication & authorization framework
- **JWT (JSON Web Token)** - Token-based authentication
- **jjwt** - JWT library for Java
- **BCrypt** - Password encoding

### Development & Testing
- **JUnit 5** - Unit testing framework
- **Mockito** - Mocking framework for tests
- **Spring Boot Test** - Testing utilities
- **MockMvc** - Testing REST controllers

### API Documentation
- **SpringDoc OpenAPI** - OpenAPI/Swagger integration
- **Swagger UI** - Interactive API documentation

### Utilities
- **Lombok** - Reduces boilerplate code (getters, setters)
- **Jackson** - JSON serialization/deserialization
- **SLF4J** - Logging abstraction

---

## Development Ports Reference

### Service Ports

| Service | Port | Application Name | 
|---------|------|---|
| **Eureka Server** | **8761** | eureka-server |
| **API Gateway** | **8000** | api-gateway |
| **Auth Service** | **8083** | authservice |
| **Inventory Service** | **8081** | inventoryservice |
| **Service Scheduling** | **8082** | servicescheduling |
| **Vehicle Service** | **8085** | vehicleservice |
| **Invoice Service** | **8084** | invoiceservice |
| **MySQL Database** | **3306** | N/A |
| **Frontend (Angular)** | **4200** | N/A |

### Port Usage Summary

```
8000  ▲ API Gateway (entry point for all requests)
      │
8081  ├─ Inventory Service (spare parts)
8082  ├─ Service Scheduling (service records)
8083  ├─ Auth Service (JWT, user management)
8084  ├─ Invoice Service (billing)
8085  └─ Vehicle Service (vehicle management)

8761  ─ Eureka Server (service discovery/registry)

3306  ─ MySQL Database
4200  ─ Frontend (Angular/React)
```

### Accessing Services

#### Direct Access (Bypassing Gateway)
```
http://localhost:8081/api/inventoryservice/...     (Inventory Service)
http://localhost:8082/api/serviceRecord/...        (Service Scheduling)
http://localhost:8083/auth/...                     (Auth Service)
http://localhost:8084/api/invoices/...             (Invoice Service)
http://localhost:8085/api/vehicles/...             (Vehicle Service)
```

#### Through API Gateway (Recommended)
```
http://localhost:8000/api/inventoryservice/...     (Inventory Service)
http://localhost:8000/api/serviceRecord/...        (Service Scheduling)
http://localhost:8000/auth/...                     (Auth Service - Public)
http://localhost:8000/api/invoices/...             (Invoice Service)
http://localhost:8000/api/vehicles/...             (Vehicle Service)
http://localhost:8000/admin/...                    (Admin endpoints)
```

#### Admin Dashboards
```
http://localhost:8761                              (Eureka Dashboard)
```

---

## Summary

The AutoTrack VMS Backend is a comprehensive microservices-based system designed for managing vehicle services, inventory, and billing. The architecture ensures:

1. **Scalability**: Each service can be scaled independently
2. **Resilience**: Services continue operating even if one service fails
3. **Maintainability**: Clear separation of concerns with focused services
4. **Security**: JWT-based authentication with role-based access control
5. **Flexibility**: Easy to add new services or modify existing ones

All services communicate via well-defined REST APIs, with Eureka handling service discovery and the API Gateway providing a unified entry point for clients.

---

**Document Version**: 1.0  
**Last Updated**: May 2026  
**Author**: Backend Development Team
