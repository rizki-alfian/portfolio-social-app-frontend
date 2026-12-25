# Social App Frontend — Product Requirements Document

> 🇬🇧 English · [🇮🇩 Bahasa Indonesia](./PRD-id.md)
>
> Goals and features cover the whole product. The technical sections are for the frontend only; the backend part is in [PRD backend](https://github.com/rizki-alfian/portfolio-social-app-backend/blob/main/PRD.md).

## Overview

A real-time social networking platform where users can share posts, follow each other, engage with content through likes and comments, and communicate via direct messaging — powered by an event-driven notification system.

---

## Problem Statement

People need a platform to connect with others, share thoughts and photos, and have real-time conversations. This project is built to demonstrate:

- **Dual-database architecture**: PostgreSQL for relational data (users, posts, follows) and MongoDB for high-volume, flexible document data (messages, notifications)
- **Event-driven design**: RabbitMQ for decoupled notification delivery
- **Real-time communication**: Socket.io for live chat and instant notifications
- **Modern React SPA**: Vite-based React (differentiated from Next.js used in other projects)

---

## Goals

- Enable content creation and social interaction (posts, likes, comments)
- Build a personalized feed based on followed users
- Deliver real-time direct messaging between users
- Send instant notifications through an event-driven architecture
- Showcase multi-database design decisions under a single backend

---

## Target Users

| User Type | Description |
|-----------|-------------|
| Content Creators | Users who regularly post text and photo content |
| Social Browsers | Users who follow others and interact with their content |
| Active Communicators | Users who rely on direct messaging for real-time conversation |

---

## Features

### MVP (Must Have)

- [ ] User authentication — register, login, logout (JWT + Google OAuth)
- [ ] User profile — avatar, bio, follower / following count
- [ ] Create, edit, and delete posts (text + optional image)
- [ ] Follow and unfollow users
- [ ] Personalized feed — paginated posts from followed users
- [ ] Like and comment on posts
- [ ] Real-time direct messaging (Socket.io)
- [ ] Real-time notifications — new follower, like, comment, message (RabbitMQ + Socket.io)
- [ ] Image upload for posts and avatars (AWS S3)

### Nice to Have

- [ ] Story / status feature (auto-expire after 24 hours)
- [ ] Post bookmarks
- [ ] Explore / discover page (trending posts, suggested users)
- [ ] User search by username or name
- [ ] Read receipts in messages

---

## Tech Stack

| Layer | Technology | Reason |
|-------|-----------|--------|
| Frontend | React + Vite, TypeScript, TailwindCSS | SPA for real-time UX; differentiates from Next.js in other projects |
| Real-time Client | Socket.io client | Pairs with Socket.io server for live events |
| Real-time | Socket.io | Bidirectional real-time events (chat, notifications) |
| CI/CD | GitHub Actions | Automated test, lint, and deploy on every push |

---

## API and real-time events

The frontend only talks to the backend, never directly to a database.

- [API endpoints](https://github.com/rizki-alfian/portfolio-social-app-backend/blob/main/README.md#api-surface)
- [Socket events](https://github.com/rizki-alfian/portfolio-social-app-backend/blob/main/README.md#realtime-socket-events)
- [Database schema and notification flow](https://github.com/rizki-alfian/portfolio-social-app-backend/blob/main/PRD.md)

---

## Deployment

| Service | Platform | Cost |
|---------|---------|------|
| Frontend | [Vercel](https://vercel.com) | Free |
| CI/CD | [GitHub Actions](https://github.com/features/actions) | Free for public repos |

---

## Performance Targets

| Metric | Target |
|--------|--------|
| Feed load time | < 1 second |
| Message delivery latency (Socket.io) | < 100ms |
| Notification delivery latency | < 500ms |
| Image upload to S3 | < 3 seconds |
