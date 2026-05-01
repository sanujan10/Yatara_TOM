# Mobile App API Integration Guide

## Authentication Endpoints

### Sign In
```javascript
POST /api/auth/login
Body: { email: string, password: string }
Response: { user: User, token: JWT }
```

### Sign Up
```javascript
POST /api/auth/signup
Body: { name: string, email: string, phone: string, password: string }
Response: { user: User, token: JWT }
```

### Logout
```javascript
POST /api/auth/logout
Response: { success: boolean }
```

## User Endpoints

### Get Profile
```javascript
GET /api/users/profile
Response: User
```

### Update Profile
```javascript
PUT /api/users/profile
Body: { name?: string, phone?: string, ... }
Response: User
```

### Get All Users (Admin)
```javascript
GET /api/users
Response: User[]
```

## Booking Endpoints

### Get My Bookings
```javascript
GET /api/bookings/my-bookings
Response: Booking[]
```

### Get All Bookings
```javascript
GET /api/bookings
Response: Booking[]
```

### Create Booking
```javascript
POST /api/bookings
Body: { package: string, startDate: date, endDate: date, ... }
Response: Booking
```

### Update Booking Status
```javascript
PUT /api/bookings/:id/status
Body: { status: 'pending' | 'active' | 'completed' | 'cancelled' }
Response: Booking
```

## Package Endpoints

### Get All Packages
```javascript
GET /api/packages
Response: Package[]
```

### Get Package by ID
```javascript
GET /api/packages/:id
Response: Package
```

## Vehicle Endpoints

### Get All Vehicles
```javascript
GET /api/vehicles
Response: Vehicle[]
```

### Get Available Vehicles
```javascript
GET /api/vehicles/available?from=date&to=date
Response: Vehicle[]
```

## Profit Endpoints (Admin)

### Get Profit Stats
```javascript
GET /api/profit/stats
Response: ProfitStats
```

### Get Profit by Date Range
```javascript
GET /api/profit/range?startDate=date&endDate=date
Response: Profit[]
```

## Response Format

### Success Response
```javascript
{
  success: true,
  data: {
    // Response data
  },
  message: "Operation successful"
}
```

### Error Response
```javascript
{
  success: false,
  message: "Error message",
  status: 400
}
```

## Error Codes

- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Server Error

## Usage Example

```javascript
import { bookingAPI } from '../services/api';
import Toast from 'react-native-toast-message';

// Fetch bookings
try {
  const response = await bookingAPI.getMyBookings();
  setBookings(response.data);
} catch (error) {
  Toast.show({
    type: 'error',
    text1: 'Error',
    text2: error.response?.data?.message || 'Failed to fetch bookings'
  });
}

// Create booking
try {
  const response = await bookingAPI.create({
    package: packageId,
    startDate: '2024-06-01',
    endDate: '2024-06-05',
    totalPrice: 50000
  });
  Toast.show({
    type: 'success',
    text1: 'Success',
    text2: 'Booking created successfully'
  });
} catch (error) {
  // Handle error
}
```

## Token Management

Tokens are automatically:
- Attached to all requests in Authorization header
- Refreshed on 401 responses
- Cleared on logout
- Persisted in AsyncStorage

## Rate Limiting

- API requests are limited to prevent abuse
- Implement retry logic for failed requests
- Cache data when possible

## Best Practices

1. Always handle errors with try-catch
2. Show loading states during API calls
3. Validate data before sending
4. Use appropriate HTTP methods
5. Implement pagination for large datasets
6. Cache frequently accessed data
