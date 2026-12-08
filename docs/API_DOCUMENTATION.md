
# PlaceSaver API Documentation

## 1. API Overview

PlaceSaver is a mobile application developed using React Native and Expo, integrated with a Laravel backend. The API allows the mobile application to communicate with the backend and manage user accounts and saved places.

The API follows RESTful principles and uses JSON for data exchange between the mobile application and Laravel backend.

## 2. API Base URL

The API uses Laravel's `/api` route prefix.

**Local development:**

```text
http://127.0.0.1:8000/api
```

**Physical Android device:**

```text
http://YOUR_SERVER_IP:8000/api
```

Replace `YOUR_SERVER_IP` with the IP address of the computer running the Laravel backend.

## 3. Authentication

PlaceSaver uses Laravel Sanctum for token-based authentication.

Authenticated requests must include the user's API token in the Authorization header.

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
Content-Type: application/json
```

Endpoints that require authentication must receive a valid access token.
