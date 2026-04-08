import axios from 'axios';

const API_URL = 'http://localhost:5000/api/auth';

const testAuth = async () => {
  try {
    console.log('=== Testing Phase 2: Authentication ===\n');

    // Test 1: Register a new user
    console.log('Test 1: Registering user...');
    const registerResponse = await axios.post(`${API_URL}/register`, {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      phone: '9876543210',
      longitude: 77.2273,
      latitude: 28.6139,
      address: '123 Test Street',
      city: 'Delhi',
      state: 'DL',
      zipcode: '110001'
    });
    
    console.log('✅ Registration successful');
    console.log('Token:', registerResponse.data.token.substring(0, 20) + '...');
    console.log('User ID:', registerResponse.data.user.id);
    console.log('User Name:', registerResponse.data.user.name, '\n');

    const token = registerResponse.data.token;
    const userId = registerResponse.data.user.id;

    // Test 2: Login with credentials
    console.log('Test 2: Logging in...');
    const loginResponse = await axios.post(`${API_URL}/login`, {
      email: 'john@example.com',
      password: 'password123'
    });
    
    console.log('✅ Login successful');
    console.log('Token:', loginResponse.data.token.substring(0, 20) + '...');
    console.log('User Name:', loginResponse.data.user.name, '\n');

    // Test 3: Get current user with token
    console.log('Test 3: Getting current user profile...');
    const profileResponse = await axios.get(`${API_URL}/me`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    
    console.log('✅ Profile fetched successfully');
    console.log('User:', profileResponse.data.name);
    console.log('Email:', profileResponse.data.email);
    console.log('Location:', profileResponse.data.location.address, '\n');

    // Test 4: Update profile
    console.log('Test 4: Updating profile...');
    const updateResponse = await axios.put(
      `${API_URL}/profile`,
      {
        bio: 'I love renting items!',
        name: 'John Doe Updated'
      },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    
    console.log('✅ Profile updated successfully');
    console.log('New bio:', updateResponse.data.user.bio, '\n');

    // Test 5: Verify token protection (without token)
    console.log('Test 5: Testing token protection (should fail)...');
    try {
      await axios.get(`${API_URL}/me`);
      console.log('❌ Should have failed - no token provided');
    } catch (error) {
      if (error.response && error.response.status === 401) {
        console.log('✅ Token protection working - rejected request without token\n');
      }
    }

    console.log('=== Phase 2: All tests passed! ===');
    process.exit(0);

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data?.message || error.message);
    process.exit(1);
  }
};

testAuth();
