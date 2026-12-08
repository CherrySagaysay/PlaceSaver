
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
