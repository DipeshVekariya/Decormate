const axios = require('axios');

const API_BASE_URL = 'http://10.48.187.231:5001';

// Test function to verify backend connectivity
async function testBackendConnection() {
  console.log('🔍 Testing backend connection...');
  console.log('📍 API_BASE_URL:', API_BASE_URL);
  
  try {
    // Test the regular furniture chat endpoint
    console.log('\n🔄 Testing /furniture-chat endpoint...');
    
    const requestPayload = {
      message: "I need a modern sofa for my living room",
      userId: "test-user",
      context: {}
    };
    
    console.log('📤 Request payload:', JSON.stringify(requestPayload, null, 2));
    
    const response = await axios.post(
      `${API_BASE_URL}/furniture-chat`,
      requestPayload,
      {
        timeout: 30000,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
    
    console.log('✅ Response received:', response.status);
    console.log('📥 Response data:', JSON.stringify(response.data, null, 2));
    
    if (response.data.success) {
      console.log('\n🎉 Backend connection successful!');
      console.log('🤖 AI Response:', response.data.response);
      console.log('🛋️ Products found:', response.data.products?.length || 0);
    } else {
      console.log('\n⚠️ Backend responded but with error:', response.data.error);
    }
    
  } catch (error) {
    console.error('\n❌ Backend connection failed:');
    
    if (error.code === 'ECONNREFUSED') {
      console.error('🚨 Connection refused - backend server is not running on', API_BASE_URL);
      console.error('   Make sure the Flask server is started and accessible');
    } else if (error.code === 'ETIMEDOUT') {
      console.error('🚨 Connection timeout - backend server is too slow or unreachable');
    } else if (error.response) {
      console.error('🚨 HTTP Error:', error.response.status, error.response.statusText);
      console.error('   Response data:', error.response.data);
    } else {
      console.error('🚨 Network/Other Error:', error.message);
    }
    
    console.error('\n🛠️ Troubleshooting suggestions:');
    console.error('1. Ensure the Flask backend is running: python app.py');
    console.error('2. Check if the IP address is correct: ping 10.48.187.231');
    console.error('3. Verify firewall settings allow connections on port 5000');
    console.error('4. Test with curl: curl -X POST http://10.48.187.231:5001/furniture-chat -H "Content-Type: application/json" -d "{\\"message\\": \\"test\\"}"');
  }
}

// Run the test
testBackendConnection();
