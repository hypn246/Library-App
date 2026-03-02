# Library Management System

A full-stack Library Management System with a mobile frontend built using React Native and a backend developed with Django framework.
The system allows users to browse books, borrow/return books, rating and commenting. Librarian can adjust the learning material and resource and Administrators to review stats.

## Getting Started

Follow these instructions to set up and run the project on your local machine.

### Prerequisites

Make sure you have the following installed:

*   Node.js and npm (for the frontend)
*   Python and pip (for the backend)

### Installation

#### Frontend

Navigate to the `frontend` directory & Install the npm packages:

```bash
cd frontend
npm install
```

#### Backend

Navigate to the `backend` directory & Install the Python libraries:

```bashd
cd backend/libraryproject
pip install -r requirements.txt
```

### Start project
**Note:** Create .env file first in `backend/libraryproject/.env `
```bash
SECRET_KEY=

CLIENT_ID=
CLIENT_SECRET=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

and `frontend/.env` with the same cliend id and secret as backend
```bash
CLIENT_ID=
CLIENT_SECRET=
```



**Note:** In my machine, the *BASE_URL* in `.env` sometimes useless, IDK why but react-native dismiss.

The way I used to config the `BASE_URL` is edit it in `/frontend/utils/Apis.js`

#### Frontend
```bash
cd frontend
npm start
```

#### Backend

```bash
cd backend/libraryproject
pip install -r requirements.txt
```
   