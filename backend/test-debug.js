import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

try {
  console.log('Testing registration...');
  const response = await axios.post(`${API_URL}/auth/register`, {
    name: 'Debug User',
    email: `debug-${Date.now()}@example.com`,
    password: 'password123',
    phone: '9876543210',
    longitude: 77.2273,
    latitude: 28.6139,
    address: '456 Main Street',
    city: 'Delhi',
    state: 'DL',
    zipcode: '110001'
  });
  console.log('✅ Registration successful');
  console.log(JSON.stringify(response.data, null, 2));
} catch (error) {
  console.error('❌ Registration failed');
  console.error('Status:', error.response?.status);
  console.error('Data:', JSON.stringify(error.response?.data, null, 2));
  console.error('Message:', error.message);
}
