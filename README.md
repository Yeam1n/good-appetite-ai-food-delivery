# Good Appetite — AI-Powered Food Delivery App

Good Appetite is a full-stack food delivery mobile application built with an Expo React Native frontend, a Spring Boot backend, MySQL database, and AI-based food recommendation support. The system includes customer ordering, restaurant owner management, super admin approval, JWT authentication, email verification, image upload, order handling, notifications, and weather-based AI food suggestions.

---

## Project Overview

This project allows customers to browse approved restaurants, search food items, add products to cart, place orders, manage profiles, and view personalized food recommendations. Restaurant owners can register their restaurant, add and manage food items, view customer orders, and update order status after super admin approval.

The super admin controls restaurant approval, monitors users, checks platform statistics, and manages restaurant approval status.

The AI recommendation feature uses weather, meal time, temperature, budget, spice preference, sweet preference, humidity, rain level, estimated delivery time, and previous rating to suggest suitable foods.

---

## Current Project Structure

```text
good-appetite-ai-food-delivery/
├── backend-spring-boot/
├── Food-Delivery-App-frontend/
├── docs/
│   ├── screenshots/
│   └── api-endpoints.md
├── .env.example
├── .gitignore
└── README.md
```

If you keep the AI model as a separate service, add it like this:

```text
good-appetite-ai-food-delivery/
├── ai-model/
│   ├── app.py
│   ├── train.py
│   ├── predict.py
│   ├── requirements.txt
│   └── README.md
```

---

## Main Features

### Customer Features

- User registration with email verification
- Secure login using JWT authentication
- Browse approved restaurants
- Search restaurants and food items
- Add food items to cart
- Update cart quantity and remove items
- Place orders
- View order history
- Receive notifications
- Get AI-powered food recommendations based on weather and user preference

### Restaurant Owner Features

- Restaurant owner registration and login
- Create restaurant profile
- Track restaurant approval status
- Add, update, and delete food items
- View restaurant orders
- Update order status
- Receive order notifications

### Super Admin Features

- Super admin login
- View customers and restaurant owners
- View pending, approved, and rejected restaurants
- Approve or reject restaurant registration requests
- View dashboard statistics

### Backend Features

- JWT-based authentication and authorization
- Role-based access control
- Email verification
- Password reset flow
- Restaurant approval workflow
- Cart and order management
- File upload support
- Notification system
- Weather and AI recommendation API bridge

### AI Features

- Flask-based prediction API
- Random Forest machine learning model
- Label encoding for categorical data
- Top food recommendation prediction
- Primary food suggestion with recommendation context

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Expo React Native, TypeScript, Expo Router |
| Backend | Java, Spring Boot, Spring Security, Spring Data JPA |
| Database | MySQL |
| AI Service | Python, Flask, scikit-learn |
| Authentication | JWT |
| Local Storage | Expo SecureStore |
| API Testing | Postman |
| Local Tunnel | ngrok |
| Version Control | Git and GitHub |

---

## Frontend Structure

```text
Food-Delivery-App-frontend/
├── app/
│   ├── (tabs)/
│   ├── owner/
│   ├── super-admin/
│   ├── login.tsx
│   ├── signup.tsx
│   ├── auth-details.tsx
│   └── verify-code.tsx
├── assets/
├── components/
├── constants/
├── context/
├── lib/
│   ├── api.ts
│   ├── storage.ts
│   └── services/
├── store/
└── package.json
```

---

## Backend Structure

```text
backend-spring-boot/
├── src/main/java/com/zosh/
│   ├── config/
│   ├── controller/
│   ├── service/
│   ├── repository/
│   ├── model/
│   ├── request/
│   ├── response/
│   └── domain/
├── src/main/resources/
│   └── application.properties
└── pom.xml
```

---

## Environment Variables

Do not upload real passwords, API keys, mail credentials, JWT secrets, payment keys, or ngrok auth tokens to GitHub.

Keep real values inside a local `.env` file and upload only `.env.example`.

Example:

```env
# Backend
DB_URL=jdbc:mysql://localhost:3306/khabar
DB_USERNAME=root
DB_PASSWORD=your_database_password

JWT_SECRET=your_jwt_secret

MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your_email@gmail.com
MAIL_PASSWORD=your_email_app_password

PUBLIC_BASE_URL=https://your-ngrok-or-domain-url
AI_API_BASE_URL=http://localhost:5000/predict

WEATHER_API_KEY=your_openweather_api_key
STRIPE_API_KEY=your_stripe_key
RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret

# Frontend
EXPO_PUBLIC_API_URL=http://localhost:5454
EXPO_PUBLIC_WEATHER_API_KEY=your_openweather_api_key
```

---

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/good-appetite-ai-food-delivery.git
cd good-appetite-ai-food-delivery
```

---

## Backend Setup

### Requirements

- Java 17
- Maven
- MySQL
- IntelliJ IDEA or VS Code

### Steps

Go to the backend folder:

```bash
cd backend-spring-boot
```

Create the MySQL database:

```sql
CREATE DATABASE khabar;
```

Update your local environment variables or `application.properties` with database, mail, JWT, weather, and payment settings.

Run the backend:

```bash
mvn spring-boot:run
```

Backend runs on:

```text
http://localhost:5454
```

---

## Frontend Setup

### Requirements

- Node.js
- npm
- Expo Go app or Android emulator

### Steps

Go to the frontend folder:

```bash
cd Food-Delivery-App-frontend
```

Install dependencies:

```bash
npm install
```

Create a local `.env` file:

```env
EXPO_PUBLIC_API_URL=http://localhost:5454
EXPO_PUBLIC_WEATHER_API_KEY=your_openweather_api_key
```

Run the app:

```bash
npx expo start
```

---

## AI Model Setup

If your AI model is stored in a separate `ai-model/` folder, run it before using AI recommendations.

### Requirements

- Python 3.10+
- pip

### Steps

```bash
cd ai-model
python -m venv venv
```

Activate the virtual environment:

```bash
# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Train the model:

```bash
python train.py
```

Run the Flask API:

```bash
python app.py
```

AI service runs on:

```text
http://localhost:5000
```

Prediction endpoint:

```text
POST /predict
```

---

## Important API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/signup` | Register a new user |
| POST | `/auth/verify-email` | Verify email code |
| POST | `/auth/signin` | Login user |
| POST | `/auth/forgot-password/send-code` | Send password reset code |
| POST | `/auth/forgot-password/verify-code` | Verify password reset code |
| POST | `/auth/forgot-password/reset-password` | Reset password |

### Restaurant

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/restaurants` | Get approved restaurants |
| GET | `/api/restaurants/search` | Search restaurants |
| POST | `/api/admin/restaurants` | Create restaurant profile |
| PUT | `/api/admin/restaurants/{id}` | Update restaurant |
| DELETE | `/api/admin/restaurants/{id}` | Delete restaurant |

### Food

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/food/search` | Search food |
| GET | `/api/food/restaurant/{restaurantId}` | Get food by restaurant |
| POST | `/api/admin/food` | Add food |
| PUT | `/api/admin/food/{id}` | Update food |
| DELETE | `/api/admin/food/{id}` | Delete food |

### Cart and Order

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/cart` | Get user cart |
| PUT | `/api/cart/add` | Add item to cart |
| PUT | `/api/cart-item/update` | Update cart item quantity |
| DELETE | `/api/cart-item/{id}/remove` | Remove item from cart |
| POST | `/api/order` | Create order |
| GET | `/api/order/user` | Get user order history |
| GET | `/api/admin/order/restaurant/{id}` | Get restaurant orders |

### Super Admin

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/super-admin/stats` | Get dashboard statistics |
| GET | `/api/super-admin/restaurants/pending` | Get pending restaurants |
| PUT | `/api/super-admin/restaurants/{id}/approve` | Approve restaurant |
| PUT | `/api/super-admin/restaurants/{id}/reject` | Reject restaurant |

### AI Recommendation

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/weather/ai-recommend` | Get AI food recommendations from backend |
| POST | `/predict` | Flask AI prediction endpoint |

---

## Security Features

- JWT authentication
- Role-based route protection
- Password encryption using Spring Security password encoder
- Email verification before account activation
- Protected admin and super admin routes
- Secure token storage using Expo SecureStore
- Server-side authorization checks
- Environment variable support for sensitive configuration

---

## Screenshots

Add screenshots inside:

```text
docs/screenshots/
```

Recommended screenshot names:

```text
home.png
login.png
signup.png
email-verification.png
cart.png
payment.png
order-history.png
owner-dashboard.png
add-food.png
super-admin-dashboard.png
ai-recommendation.png
```

Example:

### Home Screen

![Home Screen](docs/screenshots/home.png)

### AI Food Recommendation

![AI Recommendation](docs/screenshots/ai-recommendation.png)

### Restaurant Owner Dashboard

![Owner Dashboard](docs/screenshots/owner-dashboard.png)

### Super Admin Dashboard

![Super Admin Dashboard](docs/screenshots/super-admin-dashboard.png)

---

## Common Development Notes

Before pushing to GitHub:

- Remove real passwords, API keys, and payment keys
- Remove `node_modules`
- Remove backend `target`
- Remove `.idea`
- Remove Expo cache folders
- Do not upload private ngrok auth tokens
- Use `.env.example` for sample configuration
- Keep real `.env` ignored
- Add screenshots inside `docs/screenshots`
- Write clear commit messages

---

## GitHub Upload Commands

```bash
git init
git add .
git commit -m "Initial commit: Good Appetite AI food delivery app"
git branch -M main
git remote add origin https://github.com/your-username/good-appetite-ai-food-delivery.git
git push -u origin main
```

For later updates:

```bash
git add .
git commit -m "Update project files"
git push
```

---

## Future Improvements

- Deploy backend to a cloud server
- Deploy AI model as a separate hosted API
- Add production payment gateway flow
- Add real-time order tracking
- Add push notifications
- Add restaurant analytics dashboard
- Improve the recommendation model
- Add automated backend tests
- Add frontend UI tests
- Improve file upload validation
- Add Docker support

---

## Author

**Yeamin Sheikh**  
B.Sc. in Computer Science and Engineering  
Bangladesh University of Business and Technology  

Software Development | Mobile App Development | Frontend Development | Backend Development | AI Integration

---

## License

This project is developed for academic and portfolio purposes.
