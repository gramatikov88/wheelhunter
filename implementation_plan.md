# Implementation Plan - WheelHunter (Hot Wheels Social Network)

## Overview
A social network application for Hot Wheels collectors to manage collections, interact, and trade/chat.

## Tech Stack
- **Frontend**: React (Vite)
- **Styling**: Tailwind CSS (Version TBD)
- **Backend**: PHP (Vanilla or simple router)
- **Database**: MySQL

## Database Schema (Draft)
### Users
- `id`: INT, PK, AI
- `username`: VARCHAR
- `email`: VARCHAR
- `password_hash`: VARCHAR
- `avatar`: VARCHAR (URL)
- `status`: TEXT
- `created_at`: DATETIME

### Cars (Collection)
- `id`: INT, PK, AI
- `user_id`: INT, FK
- `model_name`: VARCHAR
- `series`: VARCHAR
- `year`: INT
- `type`: ENUM('Mainline', 'Treasure Hunt', 'Super Treasure Hunt')
- `photo`: VARCHAR
- `notes`: TEXT
- `created_at`: DATETIME

### Social (Posts/Feed)
- `id`: INT, PK, AI
- `user_id`: INT, FK
- `content`: TEXT
- `image_url`: VARCHAR (optional)
- `related_car_id`: INT, FK (optional)
- `created_at`: DATETIME

### Interactions
- `likes`: (user_id, post_id)
- `comments`: (id, user_id, post_id, content, created_at)
- `follows`: (follower_id, followed_id)

### Chat
- `messages`: (id, sender_id, receiver_id, content, is_read, created_at)

## Phase 1: Setup & Foundation
- [ ] Initialize React project (Client)
- [ ] Setup PHP backend structure (API)
- [ ] Setup MySQL Database & Connection
- [ ] Configure CORS & Environment variables

## Phase 2: Authentication & Profile
- [ ] Registration API & UI
- [ ] Login API & UI
- [ ] User Profile (View/Edit)
- [ ] Session Management

## Phase 3: Collection Management
- [ ] Add Car to Collection (Upload photo, details)
- [ ] View My Collection
- [ ] View User's Collection

## Phase 4: Social Features
- [ ] Activity Feed (New cars, status updates)
- [ ] Like & Comment system
- [ ] Follow/Unfollow users

## Phase 5: Real-time Chat
- [ ] Chat UI
- [ ] Message API (Polling/Long-polling mechanism for PHP)

## Phase 6: Polish & UI/UX
- [ ] Tailwind Styling (Dark mode, Glassmorphism)
- [ ] Responsive Design
- [ ] Animations
