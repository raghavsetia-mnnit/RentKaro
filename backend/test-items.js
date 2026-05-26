import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const testPhase3 = async () => {
  try {
    console.log('=== Testing Phase 3: Items & Geospatial Search ===\n');

    // First, register a user
    console.log('Step 1: Registering user...');
    const userResponse = await axios.post(`${API_URL}/auth/register`, {
      name: 'Jane Smith',
      email: `jane-${Date.now()}@example.com`, // Use unique email to avoid conflicts
      password: 'password123',
      phone: '9876543210',
      longitude: 77.2273,
      latitude: 28.6139,
      address: '456 Main Street',
      city: 'Delhi',
      state: 'DL',
      zipcode: '110001'
    });
    
    const token = userResponse.data.token;
    console.log('✅ User registered\n');

    // Create first item near Delhi
    console.log('Step 2: Creating items...');
    const item1Response = await axios.post(
      `${API_URL}/items/create`,
      {
        title: 'Mountain Bike',
        description: 'Trek mountain bike, great condition',
        category: 'Sports',
        pricePerDay: 500,
        condition: 'Like New',
        longitude: 77.2273,
        latitude: 28.6139,
        address: 'Delhi',
        city: 'Delhi',
        state: 'DL',
        zipcode: '110001'
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );
    
    const item1Id = item1Response.data.item._id;
    console.log('✅ Item 1 created:', item1Response.data.item.title);

    // Create second item nearby
    const item2Response = await axios.post(
      `${API_URL}/items/create`,
      {
        title: 'Laptop Backpack',
        description: 'Waterproof laptop backpack',
        category: 'Electronics',
        pricePerDay: 200,
        condition: 'Good',
        longitude: 77.2100,
        latitude: 28.6200,
        address: 'Delhi Central',
        city: 'Delhi',
        state: 'DL',
        zipcode: '110002'
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );
    
    const item2Id = item2Response.data.item._id;
    console.log('✅ Item 2 created:', item2Response.data.item.title, '\n');

    // Test 3: Get all items
    console.log('Step 3: Fetching all items...');
    const allItemsResponse = await axios.get(`${API_URL}/items/all?limit=10`);
    console.log('✅ Total items:', allItemsResponse.data.pagination.total);
    console.log('Items in response:', allItemsResponse.data.items.length, '\n');

    // Test 4: Get item by ID
    console.log('Step 4: Fetching item by ID...');
    const itemByIdResponse = await axios.get(`${API_URL}/items/${item1Id}`);
    console.log('✅ Item fetched:', itemByIdResponse.data.title);
    console.log('Views:', itemByIdResponse.data.views, '\n');

    // Test 5: Geospatial search - Search items near Delhi
    console.log('Step 5: Geospatial search - Finding items near Delhi (77.2273, 28.6139)...');
    const searchResponse = await axios.get(`${API_URL}/items/search`, {
      params: {
        longitude: 77.2273,
        latitude: 28.6139,
        maxDistance: 100000 // 100km radius
      }
    });
    
    console.log('✅ Search completed');
    console.log('Items found:', searchResponse.data.count);
    searchResponse.data.items.forEach((item, idx) => {
      console.log(`  ${idx + 1}. ${item.title} - Distance: ${item.distance.toFixed(2)} km`);
    });
    console.log('');

    // Test 6: Geospatial search with category filter
    console.log('Step 6: Geospatial search with category filter (Sports only)...');
    const categorySearchResponse = await axios.get(`${API_URL}/items/search`, {
      params: {
        longitude: 77.2273,
        latitude: 28.6139,
        maxDistance: 100000,
        category: 'Sports'
      }
    });
    
    console.log('✅ Category filtered search completed');
    console.log('Items found:', categorySearchResponse.data.count);
    categorySearchResponse.data.items.forEach((item, idx) => {
      console.log(`  ${idx + 1}. ${item.title} (${item.category})`);
    });
    console.log('');

    // Test 7: Get items by owner
    console.log('Step 7: Getting items by owner...');
    const ownerItemsResponse = await axios.get(
      `${API_URL}/items/owner/${userResponse.data.user._id}`
    );
    console.log('✅ Owner items fetched:', ownerItemsResponse.data.length, '\n');

    // Test 8: Update item
    console.log('Step 8: Updating item...');
    const updateResponse = await axios.put(
      `${API_URL}/items/${item1Id}`,
      {
        title: 'Mountain Bike - Updated',
        pricePerDay: 600
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );
    
    console.log('✅ Item updated:', updateResponse.data.item.title);
    console.log('New price:', updateResponse.data.item.pricePerDay, '\n');

    // Test 9: Delete item
    console.log('Step 9: Deleting item...');
    await axios.delete(
      `${API_URL}/items/${item2Id}`,
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );
    
    console.log('✅ Item deleted successfully\n');

    console.log('=== Phase 3: All tests passed! ===');
    console.log('✓ CRUD operations working');
    console.log('✓ Geospatial search working with distance calculation');
    console.log('✓ Category filtering working');
    
    process.exit(0);

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data?.message || error.message);
    if (error.response?.data?.errors) {
      console.error('Validation errors:', error.response.data.errors);
    }
    process.exit(1);
  }
};

testPhase3();
