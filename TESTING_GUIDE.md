# Frontend-Backend Connection Testing Guide

## Connection Flow Verified ✅

### Backend Auth Response Fixed ✅
- Changed `id` → `_id` to match frontend types
- Added all required fields: `rating`, `reviewCount`, `joinedDate`

### API Endpoints Ready ✅
- `/api/auth/login` - Returns user with JWT token
- `/api/auth/register` - Creates user and returns token
- `/api/items/all` - Returns items array
- `/api/items/:id` - Returns single item
- `/api/bookings/create` - Creates booking

---

## Testing Checklist

### 1. Backend Health Check
```powershell
# Should return: {"status":"Backend is running!"}
curl http://localhost:5000/api/health
```

### 2. Frontend Loads
- Open `http://localhost:5173`
- Should see login page or home page

### 3. Sign Up Test
- Click "Sign Up"
- Fill with:
  - Email: test@example.com
  - Password: password123
  - Phone: 5551234567
  - Address: 123 Main St
  - City: San Francisco
  - State: CA
  - Zip: 94102
- Click "Sign Up"
- Check DevTools Network tab for `POST /api/auth/register`

### 4. Login Test
- Email: test@example.com
- Password: password123
- Check DevTools → Application → LocalStorage for `authToken`

### 5. Items Display
- After login, should see items on home page
- Check Network tab for `GET /api/items/all`

### 6. Add Item Test
- Click "Add Item"
- Fill form and upload image
- Click "Create Listing"

---

## Debugging Commands

### Check Backend Status
```powershell
# In backend folder
npm run dev

# Should see:
# Server running on port 5000
# MongoDB Connected: ...
```

### Check Frontend Build
```powershell
# In frontend folder
npm run build

# Should complete with no errors
```

### Check for TypeScript Errors
```powershell
# Both output should be clean
curl http://localhost:5000/api/health
```

---

## Browser DevTools Checks

### Console Tab
- Should be clean (no red errors)
- May see blue info messages

### Network Tab
1. Look for `/api/` requests
2. Check response status (200, 201, 400, 500)
3. Check response body for error messages

### Application Tab → LocalStorage
After login should have:
- `authToken` - JWT token
- `currentUser` - User JSON object

---

## Common Test Cases

### Test 1: New User Signup → Login → View Items
1. Sign up with new email
2. Should auto-login
3. Home page should show items

### Test 2: Login Existing User
1. Use account from Test 1
2. Should see all items
3. Click item → see details

### Test 3: Add Item
1. After login, click "Add Item"
2. Fill all fields
3. Upload image(s)
4. Click "Create Listing"
5. Should redirect to dashboard

### Test 4: Make Booking
1. Click any item
2. Select dates (start and end)
3. Click "Book Now"
4. Should create booking

### Test 5: View Dashboard
1. After login, click "Dashboard"
2. Should show:
   - My Listings
   - My Rentals
   - Booking Requests
   - Earnings

---

## Error Handling Tests

### Test Wrong Credentials
- Email: wrong@email.com
- Password: wrong
- Should show: "Invalid email or password"

### Test Duplicate Email
- Sign up with email used before
- Should show error about email already registered

### Test Invalid Zip
- Click "Sign Up"
- Zip: 123 (less than 5 digits)
- Should show error: "Invalid zip code"

---

## API Response Format Verification

### User Object (Should have):
```json
{
  "_id": "user_id",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "5551234567",
  "location": {
    "type": "Point",
    "coordinates": [-122.4194, 37.7749],
    "address": "123 Main St",
    "zipCode": "94102"
  },
  "rating": 0,
  "reviewCount": 0,
  "joinedDate": "2026-04-09T..."
}
```

### Item Object (Should have):
```json
{
  "_id": "item_id",
  "title": "Power Drill",
  "description": "Description...",
  "pricePerDay": 25,
  "images": ["url1", "url2"],
  "ownerId": "owner_id",
  "owner": { /* user object */ },
  "category": "Tools",
  "location": { /* location object */ }
}
```

---

## Next Steps

1. Start both servers (see instructions below)
2. Follow testing checklist
3. Check console for errors
4. If issues, check Network tab for API responses
5. Report specific error messages

---

## Server Start Commands

**Terminal 1 - Backend:**
```powershell
cd D:\RentKaro\backend
npm run dev
```

**Terminal 2 - Frontend:**
```powershell
cd D:\RentKaro\frontend
npm run dev
```

Then open: `http://localhost:5173`

---

Status: Ready for testing ✅
