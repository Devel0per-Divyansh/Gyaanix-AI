# Gyaanix AI

Gyaanix AI is an AI-powered academic intelligence web application designed to help engineering students prepare effectively for exams while enabling institutions to gain meaningful insights into learning progress and academic readiness.

The platform acts as a 24/7 academic mentor by transforming raw lecture notes into structured learning material, tracking study behavior, and identifying knowledge gaps early.

---

## Problem Statement

Engineering students often face:
- Unstructured exam preparation
- Content overload without clarity
- No feedback on real concept mastery
- Burnout caused by irregular study patterns

Institutions, on the other hand, lack visibility into how well students are actually understanding course material beyond grades.

Gyaanix AI addresses both problems using AI-driven learning analysis and behavior tracking.

---

## Solution Overview

Gyaanix AI enables students to upload lecture notes or study material and receive:
- Simplified explanations
- Structured summaries
- Practice questions and quizzes
- Adaptive revision suggestions

The system continuously analyzes performance and study patterns to:
- Identify weak concepts
- Track mastery levels
- Detect early burnout signals

Institutions receive aggregated insights that help reduce faculty workload and improve academic support systems.

---

## Key Features

### 1. AI-Powered Content Processing
- Upload lecture notes (PDF or text)
- AI extracts and structures key concepts
- Generates simplified explanations and summaries

### 2. Adaptive Quizzes
- Automatically generates MCQs based on uploaded content
- Uses spaced repetition for weak topics
- Difficulty adapts based on performance

### 3. Learning Intelligence Dashboard
- Mastery percentage per topic
- Time-to-readiness estimation
- Personalized revision recommendations

### 4. Study Behavior & Burnout Detection
- Tracks study frequency and consistency
- Detects irregular patterns and performance dips
- Flags early burnout risks

### 5. Data Persistence
- Stores study material, quiz attempts, and analytics
- Maintains historical performance trends

---

## Technology Stack

### Frontend
- React.js
- JavaScript

### Backend
- Xano (AI-assisted backend)
- Node.js (API integration)

### Database
- PostgreSQL (via Xano)
- Redis (for caching and performance optimization)

### AI & Cloud
- Azure OpenAI Service
- Azure Cognitive Services
- Azure App Service

---

## System Architecture (High Level)

Frontend (React)
↓
Xano APIs (Backend & Database)
↓
Azure OpenAI & Cognitive Services
↓
Analytics & Recommendation Engine

---

## Use Case

**Primary Users:**  
- Engineering students

**Secondary Users:**  
- Educational institutions
- Faculty and academic coordinators

**Adoption Model:**  
- SaaS platform for colleges and coaching institutes

---

## Project Status

- MVP under active development
- Core workflows implemented:
  - Content upload
  - AI processing
  - Quiz generation
  - Dashboard analytics

Future iterations will focus on deeper personalization and institutional reporting.

---

## About the Team

This project is developed by a student-led team from  
**Dr B R Ambedkar National Institute of Technology, Jalandhar**.

The team focuses on building practical, scalable, and impact-driven AI solutions for education using Microsoft technologies.

---

## Disclaimer

This project is developed as part of the **Microsoft Imagine Cup** and represents an early-stage MVP.  
Some features may use simulated or limited datasets for demonstration purposes.

---

## License

This project is intended for educational and demonstration purposes.
