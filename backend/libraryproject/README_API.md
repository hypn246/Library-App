# Library API Documentation

This document provides a quick overview of all available API endpoints for the Library application.

## Authentication
Most endpoints require authentication. Use OAuth2 for authentication where specified.

## Learning Materials

### List Learning Materials
- **Endpoint**: `GET /learning-materials/`
- **Permissions**: AllowAny
- **Query Parameters**:
  - `q`: Search in subject (icontains)
  - `id`: Filter by ID
  - `major`: Filter by major name (icontains)
  - `author`: Filter by author (icontains)
  - `publish_year`: Filter by publish year
  - `tag`: Filter by subject name (icontains)
- **Example**:
  ```
  GET /learning-materials/?q=math&major=computer
  ```

### Create Learning Material
- **Endpoint**: `POST /learning-materials/`
- **Permissions**: IsAuthenticated
- **Data**:
  - `title`: string (max 50)
  - `description`: string (max 3000)
  - `author`: string (max 100)
  - `publish_year`: integer
  - `genre`: integer (1=PHYSICAL, 2=DIGITAL, 3=DVD, 4=AUDIO)
  - `thumbnail`: file (optional)
  - `subject_ids`: list of tag IDs
  - `major_id`: major ID (optional)
  - `file_uploads`: list of files
- **Example**:
  ```
  POST /learning-materials/
  {
    "title": "Introduction to Python",
    "description": "A comprehensive guide...",
    "author": "John Doe",
    "publish_year": 2023,
    "genre": 2,
    "subject_ids": [1, 2],
    "major_id": 1
  }
  ```

### Get Learning Material
- **Endpoint**: `GET /learning-materials/{id}/`
- **Permissions**: AllowAny
- **Notes**: Logs access for authenticated users. Premium materials require payment.

### Delete Learning Material
- **Endpoint**: `DELETE /learning-materials/{id}/`
- **Permissions**: IsAuthenticated

### Get/Update Details
- **Endpoint**: `GET/PUT /learning-materials/{id}/detail/`
- **Permissions**: AllowAny for GET, IsAuthenticated for PUT
- **PUT Data**: title, description, author, publish_year, genre, thumbnail, subject, is_borrowed, major
- **Notes**: Logs access.

### Pay for Premium Material
- **Endpoint**: `POST /learning-materials/{id}/detail/payment/`
- **Permissions**: IsStudentUser
- **Notes**: Only for premium materials.

### Borrow Physical Material
- **Endpoint**: `POST /learning-materials/{id}/borrow/`
- **Permissions**: IsStudentUser
- **Notes**: Only for physical genre. Creates borrow record for 14 days.

### Compare Materials
- **Endpoint**: `GET /learning-materials/{id}/compare/{other_id}/`
- **Permissions**: AllowAny

### Rate Material
- **Endpoint**: `POST /learning-materials/{id}/rate/`
- **Permissions**: IsStudentUser
- **Data**:
  - `rate`: integer (1-5)
  - `comment`: string (optional)
- **Conditions**: Must have borrowed (physical), accessed (free digital), or paid (premium)
- **Example**:
  ```
  POST /learning-materials/1/rate/
  {
    "rate": 5,
    "comment": "Great book!"
  }
  ```

### Get Comments
- **Endpoint**: `GET /learning-materials/{id}/comments/`
- **Permissions**: AllowAny

### Add Comment
- **Endpoint**: `POST /learning-materials/{id}/comment/`
- **Permissions**: IsStudentUser
- **Data**:
  - `content`: string
  - `parent_id`: integer (optional, for replies)
- **Example**:
  ```
  POST /learning-materials/1/comment/
  {
    "content": "This is a comment",
    "parent_id": 5
  }
  ```

## Receipts

### List Receipts
- **Endpoint**: `GET /receipts/`
- **Permissions**: IsStudentUser

## Users

### Create User
- **Endpoint**: `POST /users/`
- **Permissions**: AllowAny
- **Data**:
  - `username`: string
  - `password`: string
  - `first_name`: string
  - `last_name`: string
  - `email`: string
  - `role`: integer (1=Admin, 2=Librarian, 3=Student)
  - `avatar`: file (optional)

### Get/Update Current User
- **Endpoint**: `GET/PATCH /users/current-user/`
- **Permissions**: IsAuthenticated
- **PATCH Data**: first_name, last_name, email, role

## User Activation

### Activate Librarian
- **Endpoint**: `PATCH /user-activate/{id}/`
- **Permissions**: IsAuthenticated, IsAdminUser
- **Notes**: Only activates users with Librarian role.