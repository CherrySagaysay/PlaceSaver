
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


## 4. Authentication Endpoints

### 4.1 Register

Creates a new PlaceSaver user account.

- **Method:** POST
- **Endpoint:** `/register`
- **Authentication:** Not required

**Request Body:**

```json
{
    "name": "Juan Dela Cruz",
    "email": "juan@example.com",
    "password": "Password12345",
    "password_confirmation": "Password12345"
}
```

**Validation Rules:**

- `name`: Required, string, maximum of 255 characters.
- `email`: Required, valid email, maximum of 255 characters, and must be unique.
- `password`: Required, string, minimum of 12 characters, and must match `password_confirmation`.

**Successful Response (201):**

```json
{
    "message": "Registration successful.",
    "user": {
        "id": 1,
        "name": "Juan Dela Cruz",
        "email": "juan@example.com"
    },
    "token": "YOUR_ACCESS_TOKEN"
}
```

### 4.2 Login

Authenticates an existing user and generates an API token.

- **Method:** POST
- **Endpoint:** `/login`
- **Authentication:** Not required

**Request Body:**

```json
{
    "email": "juan@example.com",
    "password": "Password12345"
}
```

**Successful Response (200):**

```json
{
    "message": "Login successful.",
    "user": {
        "id": 1,
        "name": "Juan Dela Cruz",
        "email": "juan@example.com"
    },
    "token": "YOUR_ACCESS_TOKEN"
}
```

**Invalid Credentials Response (422):**

```json
{
    "message": "The provided credentials are incorrect.",
    "errors": {
        "email": [
            "The provided credentials are incorrect."
        ]
    }
}
```

### 4.3 Logout

Logs out the authenticated user by deleting the current access token.

- **Method:** POST
- **Endpoint:** `/logout`
- **Authentication:** Required

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Successful Response:**

```json
{
    "message": "Logout successful."
}
```

### 4.4 Get Authenticated User

Returns the currently authenticated user's information.

- **Method:** GET
- **Endpoint:** `/user`
- **Authentication:** Required

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Response:**

Returns the authenticated user's information as a JSON object.


## 5. Retrieve All Places

Retrieves all places belonging to the currently authenticated user.

- **Method:** GET
- **Endpoint:** `/places`
- **Authentication:** Required

### Request Headers

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

### Successful Response (200)

```json
{
    "message": "Places retrieved successfully.",
    "places": [
        {
            "id": 1,
            "name": "Mountain View",
            "address": "Cebu City",
            "category": "Nature",
            "notes": "Beautiful place to visit.",
            "image_path": "places/example.jpg",
            "image_url": "http://YOUR_SERVER_IP:8000/storage/places/example.jpg"
        }
    ]
}
```

### Description

- Returns only places owned by the authenticated user.
- Places are ordered from newest to oldest.
- The `image_url` contains the accessible image URL when an image exists; otherwise, it is `null`.
- If the user has no saved places, the `places` array will be empty.


## 6. Retrieve a Single Place

Retrieves the details of a specific place owned by the authenticated user.

- **Method:** GET
- **Endpoint:** `/places/{place}`
- **Authentication:** Required

### URL Parameter

| Parameter | Description |
|---|---|
| `place` | ID of the place to retrieve |

### Request Headers

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

### Example Request

```http
GET /api/places/1
```

### Successful Response (200)

```json
{
    "message": "Place retrieved successfully.",
    "place": {
        "id": 1,
        "name": "Mountain View",
        "address": "Cebu City",
        "category": "Nature",
        "notes": "Beautiful place to visit.",
        "image_path": "places/example.jpg",
        "image_url": "http://YOUR_SERVER_IP:8000/storage/places/example.jpg"
    }
}
```

### Description

- Returns the details of the requested place.
- The place must belong to the authenticated user.
- If the place does not exist or belongs to another user, the API returns a 404 Not Found response.
- The `image_url` is `null` when the place has no uploaded image.


## 7. Create a Place

Creates a new place for the currently authenticated user.

- **Method:** POST
- **Endpoint:** `/places`
- **Authentication:** Required
- **Content-Type:** `multipart/form-data`

### Request Headers

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

### Request Parameters

| Field | Type | Required | Description |
|---|---|---|---|
| `name` | string | Yes | Name of the place (maximum 255 characters) |
| `address` | string | Yes | Address of the place (maximum 255 characters) |
| `category` | string | Yes | Place category (maximum 100 characters) |
| `notes` | string | No | Additional notes |
| `image` | file | No | Place image (maximum 5 MB) |

### Successful Response (201)

```json
{
    "message": "Place created successfully.",
    "place": {
        "id": 1,
        "name": "Mountain View",
        "address": "Cebu City",
        "category": "Nature",
        "notes": "Beautiful place to visit.",
        "image_path": "places/example.jpg",
        "image_url": "http://YOUR_SERVER_IP:8000/storage/places/example.jpg"
    }
}
```

### Description

- Creates a place under the currently authenticated user's account.
- The `name`, `address`, and `category` fields are required.
- The `notes` field is optional. If omitted, it is saved as an empty string.
- The `image` field is optional and accepts image files up to 5 MB.
- Uploaded images are stored in the public storage directory under `places`.
- The API returns the created place with its generated `image_url`.
- A `PlaceChanged` event is broadcast when a place is created.


## 8. Update a Place

Updates an existing place owned by the currently authenticated user.

- **Method:** PUT or PATCH
- **Endpoint:** `/places/{place}`
- **Authentication:** Required
- **Content-Type:** `multipart/form-data` when uploading an image

### URL Parameter

| Parameter | Description |
|---|---|
| `place` | ID of the place to update |

### Request Headers

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

### Request Parameters

| Field | Type | Required | Description |
|---|---|---|---|
| `name` | string | No | Updated place name |
| `address` | string | No | Updated address |
| `category` | string | No | Updated category |
| `notes` | string | No | Updated notes |
| `image` | file | No | New image (maximum 5 MB) |

Only the fields being updated need to be included. If provided, `name`, `address`, and `category` cannot be empty.

### Example Request

```http
PUT /api/places/1
```

### Successful Response (200)

```json
{
    "message": "Place updated successfully.",
    "place": {
        "id": 1,
        "name": "Updated Mountain View",
        "address": "Cebu City",
        "category": "Nature",
        "notes": "Updated notes",
        "image_path": "places/example.jpg",
        "image_url": "http://YOUR_SERVER_IP:8000/storage/places/example.jpg"
    }
}
```

### Description

- Updates only the fields included in the request.
- The place must belong to the currently authenticated user.
- If a new image is uploaded, the previous stored image is deleted.
- The updated place includes an `image_url`, or `null` if it has no image.
- A `PlaceChanged` event is broadcast when a place is updated.
- Returns 404 if the place does not exist or does not belong to the authenticated user.


## 9. Delete a Place

Deletes an existing place owned by the currently authenticated user.

- **Method:** DELETE
- **Endpoint:** `/places/{place}`
- **Authentication:** Required

### URL Parameter

| Parameter | Description |
|---|---|
| `place` | ID of the place to delete |

### Request Headers

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

### Example Request

```http
DELETE /api/places/1
```

### Successful Response (200)

```json
{
    "message": "Place deleted successfully."
}
```

### Description

- Deletes the specified place from the authenticated user's account.
- If the place has an uploaded image, the stored image file is also deleted.
- A `PlaceChanged` event is broadcast when a place is deleted.
- Returns 404 if the place does not exist or does not belong to the authenticated user.


## 10. Validation and Error Responses

The API validates incoming requests to ensure that submitted data follows the required format and rules.

### Validation Rules

| Field | Validation |
|---|---|
| `name` | Required, string, maximum 255 characters |
| `address` | Required, string, maximum 255 characters |
| `category` | Required, string, maximum 100 characters |
| `notes` | Optional, nullable string |
| `image` | Optional image file, maximum 5120 KB |

For updates, fields are optional, but provided `name`, `address`, and `category` values must not be empty.

### Common HTTP Status Codes

| Status Code | Description |
|---|---|
| 200 | Request successful |
| 201 | Resource successfully created |
| 401 | Authentication required or invalid |
| 404 | Requested place not found or does not belong to the authenticated user |
| 422 | Validation error or invalid login credentials |

### Example Validation Error Response (422)

```json
{
    "message": "The given data was invalid.",
    "errors": {
        "name": [
            "The name field is required."
        ]
    }
}
```

### Authentication Error

Protected endpoints require a valid Sanctum bearer token. Requests without valid authentication cannot access protected resources.

### Important Notes

- Always include the `Authorization: Bearer YOUR_ACCESS_TOKEN` header for protected endpoints.
- Use `Accept: application/json` to receive JSON responses.
- Use `multipart/form-data` when uploading images.
- Users can only retrieve, update, or delete their own places.
