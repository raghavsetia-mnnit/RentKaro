# Quick Start Guide - RentKaro

## Start Both Servers in 3 Minutes

### Prerequisites
- Node.js 16+ installed
- MongoDB running (local or Atlas)
- Cloudinary account (optional, for images)

### Step 1: Install Dependencies

**Terminal 1 - Backend**
```bash
cd backend
npm install
```

**Terminal 2 - Frontend**
```bash
cd frontend
npm install
```

### Step 2: Configure Backend

**Copy `.env.example` to `.env` and update:**
```bash
cd backend
# Windows:
copy .env.example .env
# Mac/Linux:
cp .env.example .env
```

**Edit `backend/.env`:**
```env
MONGODB_URI=mongodb://localhost:27017/rentkaro
JWT_SECRET=your_secret_key_change_this
PORT=5000
CLOUDINARY_CLOUD_NAME=your_cloudinary_name  # Optional: leave if images aren't needed
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret
FRONTEND_URL=http://localhost:3000
```

### Step 3: Frontend Already Configured

Frontend `.env` is ready at `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### Step 4: Start Servers

**Terminal 1 - Backend**
```bash
cd backend
npm run dev
```
✅ Should see: "Server running on port 5000"

**Terminal 2 - Frontend**
```bash
cd frontend
npm run dev
```
✅ Should see: "Local: http://localhost:5173"

### Step 5: Access in Browser

Open: **http://localhost:5173**

---

## First Time Setup

### Create Test Account
1. Click "Sign Up"
2. Fill all fields:
   - Email: test@example.com
   - Password: password123
   - Phone: 5551234567
   - Address: 123 Main St
   - City: San Francisco
   - State: CA
   - Zip: 94102

3. Click "Sign Up" → Auto-login ✓

### Add Your First Item
1. Click "Add Item" in header
2. Fill details:
   - Title: "DeWalt Power Drill"
   - Description: "Barely used"
   - Category: Tools
   - Price/Day: $25
   - Upload images
3. Click "Create Listing" ✓

### View Listings
- Home shows all items
- Click any card for details
- Click "Book Now" to rent

---

## What's Connected

| Feature | Backend | Frontend |
|---------|---------|----------|
| Login/Signup | ✅ JWT Auth | ✅ Auto-token save |
| Items | ✅ MongoDB | ✅ Real API calls |
| Images | ✅ Cloudinary | ✅ Multipart upload |
| Bookings | ✅ API ready | ✅ Form connected |
| Chat | ✅ Socket.IO | ✅ Real-time client |

---

## Troubleshooting

### "Connection refused" on frontend?
- Check backend is running: `npm run dev` in `backend/` folder

### "Cannot find module" error?
- Run `npm install` in folder with error

### Login doesn't work?
- Create new account or check MongoDB is running

### Images won't upload?
- Fill in Cloudinary credentials in `backend/.env`
- Or that's fine, app works without images

### Real-time chat offline?
- Supported but needs Socket.IO setup in chat component

---

## Next: Production Deployment

See `INTEGRATION_GUIDE.md` for:
- Detailed API documentation
- Security checklist
- Deployment instructions
- Advanced configuration

---

**Stuck?** Check browser console and backend terminal for errors.
