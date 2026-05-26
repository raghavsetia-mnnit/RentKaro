# RentKaro Frontend-Backend Integration Setup Checklist

## ✅ What's Been Done

### Frontend Changes
- [x] Created API client with axios (`src/services/api.ts`) with:
  - Base URL configuration
  - JWT token interceptors
  - CORS support
  - Auto-refresh on 401 errors
  - Organized API calls by module

- [x] Created Socket.IO client (`src/services/socket.ts`) for real-time chat

- [x] Updated `AppContext.tsx` to:
  - Call real backend APIs
  - Store/retrieve JWT tokens from localStorage
  - Handle errors properly
  - Initialize Socket.IO on login
  - Support file uploads

- [x] Updated Pages:
  - **Signup**: Added phone, address, city, state fields
  - **Login**: Shows backend error messages
  - **AddItem**: Handles file uploads correctly with FormData

- [x] Created `.env` file with API configuration

- [x] Added dependencies: `axios` and `socket.io-client` to `package.json`

### Backend Files
- [x] Created `.env` file with all configuration

## 🚀 Remaining Steps to Complete

### 1. Install Frontend Dependencies
```bash
cd frontend
npm install
# or with pnpm:
pnpm install
```

### 2. Install Backend Dependencies
```bash
cd backend
npm install
```

### 3. Set Up MongoDB

**Option A: Local MongoDB**
```bash
# Windows: Install from https://www.mongodb.com/try/download/community
# Then MongoDB service runs automatically

# Verify connection:
# MongoDB should be at mongodb://localhost:27017/rentkaro
```

**Option B: MongoDB Atlas (Cloud)**
```
1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create a cluster
4. Get connection string like: mongodb+srv://user:pass@cluster0.abc123.mongodb.net/rentkaro
5. Update MONGODB_URI in backend/.env
```

### 4. Set Up Cloudinary (Image Upload)

```bash
1. Go to https://cloudinary.com (create free account)
2. Get your credentials from dashboard:
   - Cloud Name
   - API Key
   - API Secret
3. Update backend/.env:
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
```

### 5. Update JWT_SECRET in Backend

```bash
# Generate a secure secret:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Update in backend/.env:
JWT_SECRET=your_generated_secret_here
```

### 6. Start Backend
```bash
cd backend
npm run dev
# Should see: "Server running on port 5000"
```

### 7. Start Frontend
```bash
cd frontend
npm run dev
# Should see: "Local: http://localhost:5173"
```

### 8. Test the Integration

**In Browser (http://localhost:5173):**

1. Try the demo credentials shown on login page
2. If no user exists, sign up with:
   - Name: Any name
   - Email: unique@email.com
   - Password: password123
   - Phone: 5551234567
   - Address: 123 Main St
   - City: San Francisco
   - State: CA
   - Zip: 94102

3. After login, you should see items
4. Try adding an item with images
5. Try booking an item

**In Terminal (Test API directly):**

```bash
# Get all items
curl http://localhost:5000/api/items/all

# Health check
curl http://localhost:5000/api/health
```

## 🔧 Configuration Files Reference

### Frontend `.env`
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### Backend `.env`
```env
MONGODB_URI=mongodb://localhost:27017/rentkaro
JWT_SECRET=your_jwt_secret_key_change_in_production
PORT=5000
NODE_ENV=development
CLOUDINARY_CLOUD_NAME=your_name
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret
FRONTEND_URL=http://localhost:3000
```

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Backend port 5000:
netstat -ano | findstr :5000  # Windows
lsof -i :5000                 # Mac/Linux

# Kill process:
taskkill /PID <PID> /F        # Windows
kill -9 <PID>                 # Mac/Linux
```

### CORS Errors
- **Issue**: "Access to XMLHttpRequest blocked by CORS"
- **Solution**: 
  - Ensure backend .env has `FRONTEND_URL=http://localhost:3000`
  - Or update to match your frontend port
  - Restart backend

### MongoDB Connection Failed
- **Issue**: "MongoServerError: connect ECONNREFUSED"
- **Solutions**:
  - Start MongoDB service
  - Or update MONGODB_URI to valid MongoDB Atlas connection
  - Verify MongoDB URI format

### Auth Token Issues
- **Issue**: "401 Invalid token"
- **Solutions**:
  - Check browser DevTools > Application > LocalStorage for `authToken`
  - Verify JWT_SECRET is same in backend
  - Try re-login to get fresh token
  - Check browser console for errors

### Socket.IO Not Connecting
- **Issue**: Real-time chat not working
- **Solutions**:
  - Check backend Socket.IO is initialized
  - Verify `VITE_SOCKET_URL` in frontend .env
  - Check browser console for connection errors
  - Ensure you're logged in (Socket.IO initializes on login)

### Cloudinary Upload Fails
- **Issue**: Image upload fails silently
- **Solutions**:
  - Verify Cloudinary credentials in backend .env
  - Check backend console for upload errors
  - Ensure images are valid formats (jpg, png, etc)
  - Check image size isn't too large

## 📊 API Testing Tools

### Using cURL
```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@email.com","password":"password123"}'

# Copy the token from response, then:
curl -H "Authorization: Bearer <TOKEN>" \
  http://localhost:5000/api/auth/me
```

### Using Postman
1. Import collection from `backend/` folder (if exists)
2. Or create requests manually
3. Set `Authorization` header: `Bearer <token>`
4. Test each endpoint

### Using VS Code REST Client
Create `.http` file:
```http
### Get all items
GET http://localhost:5000/api/items/all
```

## 📝 Adding New API Calls

### Add to Frontend API Service

**In `src/services/api.ts`:**
```typescript
export const newAPI = {
  getSomething: () => apiClient.get('/endpoint'),
  postSomething: (data: any) => apiClient.post('/endpoint', data),
};
```

### Use in Component
```typescript
const { data } = await newAPI.getSomething();
```

## 🔐 Security Checklist for Production

- [ ] Change JWT_SECRET to secure random value
- [ ] Use HTTPS (not HTTP)
- [ ] Add rate limiting to API
- [ ] Add input validation to all endpoints
- [ ] Add CORS whitelist (not *)
- [ ] Use environment variables for all secrets
- [ ] Add request logging and monitoring
- [ ] Add backup for MongoDB
- [ ] Enable SSL certificates
- [ ] Add API authentication hooks
- [ ] Implement proper error logging

## 📚 Next Steps

1. **Authentication**: 
   - Add email verification on signup
   - Add password reset functionality
   - Add OAuth (Google, GitHub)

2. **Payments**:
   - Integrate Stripe/PayPal
   - Add booking payment flow

3. **Notifications**:
   - Email notifications for bookings
   - SMS notifications
   - In-app notifications

4. **Search & Discovery**:
   - Advanced filters
   - Geolocation search
   - Category browsing

5. **User Profiles**:
   - Profile editing
   - Rating and reviews
   - User verification

6. **Chat**:
   - File sharing in chat
   - User typing indicators
   - Read receipts

7. **Testing**:
   - Unit tests (Jest)
   - Integration tests
   - E2E tests (Cypress)

## 📞 Common Issues & Solutions

| Issue | Cause | Solution |
|-------|-------|----------|
| Nothing loads in frontend | Backend not running | Start backend with `npm run dev` |
| 404 on API calls | Wrong API URL | Check `VITE_API_URL` in .env |
| Can't sign up | Duplicate email | Use different email |
| Images not uploading | Cloudinary not configured | Update Cloudinary credentials |
| Real-time chat offline | Socket.IO error | Check browser console, restart both servers |
| Can't login | MongoDB not running | Start MongoDB service |

## ✨ Features Ready to Use

✅ User Authentication (JWT)
✅ File Upload (Cloudinary)
✅ Real-time Chat (Socket.IO)
✅ Item Listings
✅ Booking System
✅ User Profiles
✅ Search & Filter
✅ Responsive UI

---

**Questions?** Check `INTEGRATION_GUIDE.md` for detailed documentation.
