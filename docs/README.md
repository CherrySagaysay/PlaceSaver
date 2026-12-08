
# PlaceSaver

## Project Overview

PlaceSaver is a cross-platform mobile application developed using React Native and Expo. It allows users to save, organize, and manage their favorite places in one convenient application.

Users can add places by providing details such as the place name, address, category, notes, and image. They can also view, edit, and delete their saved places.

The application aims to provide an organized and convenient way for users to keep track of places they have visited or want to visit in the future.

PlaceSaver also integrates with a Laravel backend through RESTful API endpoints to manage application data and user authentication.


## Project Objectives

The main objective of PlaceSaver is to develop a mobile application that helps users conveniently save, organize, and manage their favorite places.

### Specific Objectives

1. To provide a simple interface where users can add and save their favorite places.
2. To allow users to view detailed information about their saved places.
3. To enable users to update and delete saved place records.
4. To organize saved places through categories.
5. To allow users to attach images and notes to their saved places.
6. To integrate the mobile application with a Laravel backend for data management and authentication.


## Features and Functionalities

PlaceSaver provides the following main features:

### 1. Add Places
Users can save new places by entering the place name, address, category, notes, and an optional image.

### 2. View Saved Places
Users can browse their saved places and view the details of each record.

### 3. Edit Places
Users can update the information of their previously saved places.

### 4. Delete Places
Users can remove places they no longer want to keep.

### 5. Place Categories
Users can organize their saved places based on categories for easier browsing.

### 6. Image Support
Users can attach images to their saved places to make each record more informative.

### 7. User Authentication
Users can register and log in to access their accounts and manage their own saved places.

### 8. Backend Integration
The mobile application communicates with a Laravel backend through RESTful API endpoints to manage user accounts and place records.


## Technology Stack

PlaceSaver uses the following technologies for mobile application development and backend integration.

| Technology | Purpose |
|---|---|
| React Native | Development of the cross-platform mobile application |
| Expo | Development tools and environment for React Native |
| JavaScript / TypeScript | Application programming languages |
| Laravel | Backend application and RESTful API development |
| PHP | Backend programming language |
| MySQL | Database management |
| Laravel Sanctum | Token-based user authentication |
| AsyncStorage / SecureStore | Persistent storage for mobile application data and sessions |
| Context API | Mobile application state management |
| Laravel Reverb | Real-time communication and updates |


## Project Folder Structure

PlaceSaver is organized into separate directories for the mobile application and Laravel backend.

### Main Project Directories

```text
PlaceSaver/
├── app/
├── assets/
├── components/
├── constants/
├── contexts/
├── hooks/
├── backend/
├── docs/
├── package.json
└── app.json
```

### Directory Descriptions

| Directory / File | Purpose |
|---|---|
| `app/` | Contains the mobile application's screens and navigation routes |
| `assets/` | Stores images, icons, and other static resources |
| `components/` | Contains reusable UI components |
| `constants/` | Stores shared application constants |
| `contexts/` | Contains Context API state management |
| `hooks/` | Contains reusable custom hooks |
| `backend/` | Contains the Laravel backend application |
| `docs/` | Stores project documentation |
| `package.json` | Defines mobile application dependencies and scripts |
| `app.json` | Contains Expo application configuration |


## System Architecture

PlaceSaver follows a client-server architecture. The React Native mobile application serves as the client, while the Laravel application handles backend operations, authentication, and communication with the MySQL database.

### Main Components

1. **Mobile Application (React Native + Expo)** – Provides the user interface and allows users to manage their saved places.
2. **Laravel Backend** – Handles API requests, validates data, and processes application operations.
3. **RESTful API** – Connects the mobile application to the Laravel backend.
4. **Laravel Sanctum** – Handles token-based authentication for protected API requests.
5. **MySQL Database** – Stores user accounts and saved place records.

## Application Workflow

1. The user opens the PlaceSaver mobile application.
2. The user registers or logs in to their account.
3. The application communicates with the Laravel backend through API requests.
4. The backend validates the request and checks the user's authentication.
5. The backend retrieves or updates the appropriate records in the MySQL database.
6. The backend returns a response to the mobile application.
7. The application displays the updated information to the user.

This architecture allows the mobile application and backend to work together while keeping data management and authentication on the server side.


## System Prerequisites

Before installing and running PlaceSaver, ensure that the following tools and software are available:

### Mobile Application Requirements

- Node.js and npm
- Expo CLI and Expo Go application
- Git
- Code editor such as Visual Studio Code

### Backend Requirements

- PHP
- Composer
- Laravel
- MySQL
- XAMPP or another compatible local development environment

### Recommended Setup

- A computer with a stable development environment
- An Android device or emulator for testing
- A stable network connection for communication between the mobile application and Laravel backend


## Laravel Backend Installation

Follow these steps to set up the PlaceSaver Laravel backend.

### 1. Open the Project Folder

Open a terminal and navigate to the PlaceSaver project directory.

### 2. Navigate to the Backend Folder

```bash
cd backend
```

### 3. Install PHP Dependencies

```bash
composer install
```

### 4. Create the Environment File

```bash
cp .env.example .env
```

On Windows, you can also copy `.env.example` and rename the copy to `.env`.

### 5. Generate the Application Key

```bash
php artisan key:generate
```

### 6. Install Frontend Dependencies

```bash
npm install
```

The Laravel backend is now prepared for environment and database configuration.


## Environment and Database Configuration

Configure the Laravel environment file to connect the backend application to the MySQL database.

### 1. Open the Environment File

Inside the `backend` folder, open the `.env` file.

### 2. Configure the Database Connection

Update the database settings:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=placesaver
DB_USERNAME=root
DB_PASSWORD=
```

Use the database name, username, and password configured in your local MySQL environment.

### 3. Create the Database

1. Start MySQL using XAMPP or your chosen database environment.
2. Open phpMyAdmin.
3. Create a database named `placesaver`, or use the database name configured in `.env`.

### 4. Clear Laravel Configuration Cache

Run:

```bash
php artisan config:clear
```

This allows Laravel to reload the updated environment configuration.

### 5. Verify the Database Connection

Ensure that MySQL is running and that the database credentials in `.env` are correct before proceeding with migrations.


## Database Migration and Storage Setup

After configuring the database connection, prepare the Laravel database tables and file storage.

### 1. Run Database Migrations

Inside the `backend` folder, execute:

```bash
php artisan migrate
```

This creates the database tables defined in the Laravel migration files.

### 2. Create the Storage Symbolic Link

Run:

```bash
php artisan storage:link
```

This creates a symbolic link that allows publicly accessible uploaded files to be served from Laravel's public storage directory.

### 3. Verify the Setup

- Open phpMyAdmin and check whether the database tables were created.
- Confirm that the `public/storage` link exists.
- Ensure the Laravel application can access the configured database.

The database and storage are now prepared for the backend application.


## React Native Expo Installation and Configuration

Follow these steps to prepare the PlaceSaver mobile application.

### 1. Return to the Project Root

Open a new terminal or return to the main PlaceSaver project directory, not the `backend` folder.

### 2. Install Mobile Dependencies

```bash
npm install
```

This installs the packages listed in the mobile application's `package.json`.

### 3. Configure the API Connection

The mobile application must connect to the Laravel backend using its API base URL.

For an Android device connected to the same Wi-Fi network, use the computer's local IP address instead of `127.0.0.1`.

Example:

```text
http://YOUR_SERVER_IP:8000/api
```

Replace `YOUR_SERVER_IP` with the computer's actual local IP address.

### 4. Install Expo Go

Install Expo Go on an Android device to run and test the mobile application.

### 5. Prepare the Development Environment

Make sure the computer and Android device are connected to the same local network when testing through a LAN connection.


## Running the Application

Follow these steps to run the PlaceSaver backend and mobile application.

### 1. Start the Laravel Backend

Open a terminal inside the `backend` folder and run:

```bash
php artisan serve --host=0.0.0.0
```

### 2. Start Laravel Reverb

Open another terminal inside the `backend` folder and run:

```bash
php artisan reverb:start
```

### 3. Start the Expo Mobile Application

Open a terminal in the main PlaceSaver project directory and run:

```bash
npx expo start --clear
```

### 4. Connect the Mobile Application

- Open Expo Go on your Android device.
- Scan the QR code displayed in the terminal.
- Ensure that the mobile device and development computer are connected to the same network.

## Troubleshooting

| Problem | Possible Solution |
|---|---|
| Database connection failed | Check MySQL status and database credentials in `.env`. |
| API connection failed | Verify the Laravel server is running and check the configured API IP address. |
| Expo application cannot connect | Ensure both devices are on the same Wi-Fi network. |
| Missing dependencies | Run `npm install` in the appropriate project directory. |
| Storage images are unavailable | Run `php artisan storage:link` inside the backend folder. |
| Laravel configuration issues | Run `php artisan config:clear`. |

## Important Notes

- The Laravel backend must be running before using backend-dependent mobile features.
- Use the computer's local IP address when connecting an Android device to the backend over LAN.
- Do not use `127.0.0.1` as the API host on a physical Android device because it refers to the device itself.
