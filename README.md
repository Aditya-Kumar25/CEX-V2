# AllInVegas V2 — Distributed Centralized Exchange (CEX)

> A high-performance, event-driven centralized cryptocurrency exchange built using a microservices architecture, Apache Kafka, and an in-memory matching engine.

## Overview

AllInVegas V2 is the next evolution of my exchange project. Unlike traditional CRUD-based trading applications, this version is designed around the architecture used in modern exchanges.

The system separates concerns into independent services communicating through Apache Kafka, while the Exchange Engine maintains the complete trading state in memory to achieve low-latency order execution.

The goal of this project is to explore:

- Event-Driven Architecture
- Distributed Systems
- Apache Kafka
- High-throughput Order Matching
- In-memory Data Structures
- Fault Tolerant Services
- Scalable Backend Design

---

# Architecture

```
                    Frontend
                        │
                 API Gateway
                        │
        ┌───────────────┼───────────────┐
        │               │               │
   User Service   Wallet Service   Order Service
                        │
                 Kafka Event Bus
                        │
                Exchange Engine
        ┌───────────────┼────────────────┐
        │               │                │
   Matching Engine  Balance Manager  Market Manager
                        │
                Event Publisher
                        │
        ┌───────────────┼────────────────┐
        │               │                │
 Balance Service   WebSocket Service   Audit Service
                        │
                    PostgreSQL
```

---

# Exchange Engine

The Exchange Engine is the core of the exchange.

It owns every piece of mutable trading state.

No other service directly modifies:

- Order Books
- User Balances
- Open Orders
- Market State

Every operation flows through the engine.

```
Order Created

↓

Validate

↓

Lock Funds

↓

Match Orders

↓

Update Order Book

↓

Update Balances

↓

Publish Events
```

---

# Features

### Event Driven

All communication between services happens through Kafka events.

Example topics:

- orders.created
- orders.cancelled
- trades.executed
- balances.updated
- wallet.deposited
- wallet.withdrawn

---

### In-Memory Matching Engine

The engine maintains:

- Price-Time Priority
- Order Books
- Open Orders
- User Balances
- Trade Execution

This avoids unnecessary database access during matching.

---

### Low Latency Order Matching

Orders are matched entirely in memory before persistence.

---

### Kafka Based Communication

Services never directly call each other.

Instead they publish and consume events.

This provides:

- Loose Coupling
- Better Scalability
- Replayability
- Fault Isolation

---

### Microservices

- API Gateway
- User Service
- Wallet Service
- Order Service
- Balance Service
- WebSocket Service
- Exchange Engine

Each service has a single responsibility.

---

### Live Market Updates

Real-time updates using WebSockets.

- Order Book
- Trades
- Portfolio
- Balances

---

### Persistent Storage

PostgreSQL stores:

- Users
- Wallet Ledger
- Orders
- Trades
- Balances
- Audit Logs

The database is **not** used for matching.

---

# Core Components

## Matching Engine

Responsible for:

- Limit Orders
- Market Orders
- Partial Fills
- Order Book Maintenance
- Price-Time Priority

---

## Balance Manager

Responsible for:

- Locking Funds
- Unlocking Funds
- Trade Settlement
- Available Balance
- Locked Balance

---

## Order Book Manager

Maintains:

```
BTC/INR

Bids

Asks
```

using optimized in-memory data structures.

---

## Market Manager

Maintains supported markets.

Example:

- BTC/INR
- ETH/INR
- SOL/INR

---

## Event Publisher

Publishes exchange events back to Kafka.

---

# Project Goals

This project focuses on backend engineering concepts rather than building another trading UI.

Topics explored include:

- Distributed Systems
- Event Sourcing
- High Throughput Systems
- Message Queues
- Low Latency Processing
- Microservices
- Fault Tolerance
- Backend Scalability

---

# Tech Stack

## Backend

- Node.js
- TypeScript
- Express

## Messaging

- Apache Kafka

## Database

- PostgreSQL

## Cache

- Redis

## ORM

- Prisma

## Communication

- WebSockets

## Containerization

- Docker

---

# Future Roadmap

- [ ] Risk Engine
- [ ] Margin Trading
- [ ] Liquidation Engine
- [ ] Multi Matching Engines
- [ ] Kafka Partitioning by Trading Pair
- [ ] Prometheus Metrics
- [ ] Grafana Dashboards
- [ ] Kubernetes Deployment
- [ ] Distributed Order Books
- [ ] Event Replay
- [ ] CQRS Read Models

---

# Learning Outcomes

Building this project required understanding concepts beyond traditional REST APIs, including:

- Event Driven Architecture
- Apache Kafka
- Matching Algorithms
- Distributed State Management
- Order Book Design
- Balance Locking
- High Performance Backend Systems
- Microservice Communication
