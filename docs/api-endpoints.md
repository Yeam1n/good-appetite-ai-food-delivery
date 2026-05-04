# API Endpoints

## Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/signup` | Register new user |
| POST | `/auth/verify-email` | Verify email code |
| POST | `/auth/signin` | Login user |
| POST | `/auth/forgot-password/send-code` | Send reset code |
| POST | `/auth/forgot-password/verify-code` | Verify reset code |
| POST | `/auth/forgot-password/reset-password` | Reset password |

## Restaurant

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/restaurants` | Get approved restaurants |
| GET | `/api/restaurants/search` | Search restaurants |
| POST | `/api/admin/restaurants` | Create owner restaurant |
| PUT | `/api/admin/restaurants/{id}` | Update restaurant |
| DELETE | `/api/admin/restaurants/{id}` | Delete restaurant |

## Food

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/food/search` | Search food |
| GET | `/api/food/restaurant/{restaurantId}` | Get food by restaurant |
| POST | `/api/admin/food` | Add food |
| PUT | `/api/admin/food/{id}` | Update food |
| DELETE | `/api/admin/food/{id}` | Delete food |

## Cart and Order

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/cart` | Get user cart |
| PUT | `/api/cart/add` | Add item to cart |
| PUT | `/api/cart-item/update` | Update cart item |
| DELETE | `/api/cart-item/{id}/remove` | Remove cart item |
| POST | `/api/order` | Create order |
| GET | `/api/order/user` | Get user order history |
| GET | `/api/admin/order/restaurant/{id}` | Get restaurant orders |

## AI

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/weather/ai-recommend` | Backend AI recommendation bridge |
| POST | `/predict` | Flask AI prediction API |
