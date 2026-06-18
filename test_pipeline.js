const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
// Set environment variables before launching index.js
process.env.NODE_ENV = 'test';
process.env.PORT = '5001';
process.env.MONGO_URI = 'mongodb://localhost:27017/book_management_test';
process.env.JWT_SECRET = 'test_secret_key_12345';
// Clear test uploads folder if it exists
if (fs.existsSync('./uploads')) {
  fs.rmSync('./uploads', { recursive: true, force: true });
}
// Start the server (which connects to mongoose using the test URI)
const server = require('./index');
// Allow database connection to establish before executing tests
setTimeout(async () => {
  try {
    console.log('\n=============================================');
    console.log('      STARTING BOOK API INTEGRATION TESTS    ');
    console.log('=============================================\n');
    const baseUrl = 'http://localhost:5001/api/v1';
    // Clean up test collections
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.collection('users').deleteMany({});
      await mongoose.connection.collection('books').deleteMany({});
      console.log('✔ Test database collections cleared.');
    } else {
      throw new Error('Database connection is not ready.');
    }
    let authToken = '';
    // Test 1: Register User
    console.log('\n[Test 1] Register User...');
    const regRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
      }),
    });
    const regData = await regRes.json();
    console.log('Status:', regRes.status);
    console.log('Response:', regData);
    if (regRes.status !== 201 || regData.message !== 'Registration successful') {
      throw new Error('Registration test failed.');
    }
    console.log('✔ Registration test passed.');
    // Test 2: Login User
    console.log('\n[Test 2] Login User...');
    const logRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123',
      }),
    });
    const logData = await logRes.json();
    console.log('Status:', logRes.status);
    console.log('Response:', logData);
    if (logRes.status !== 200 || !logData.token) {
      throw new Error('Login test failed.');
    }
    authToken = logData.token;
    console.log('✔ Login test passed. Token obtained.');
    // Test 3: Access Protected Route without token
    console.log('\n[Test 3] Access /add/book without authorization header...');
    const noTokRes = await fetch(`${baseUrl}/add/book`, {
      method: 'POST',
    });
    const noTokData = await noTokRes.json();
    console.log('Status:', noTokRes.status);
    console.log('Response:', noTokData);
    if (noTokRes.status !== 401 || noTokData.message !== 'login first') {
      throw new Error('Expected 401 "login first".');
    }
    console.log('✔ Protected route rejection (no token) test passed.');
    // Test 4: Access Protected Route with invalid token format
    console.log('\n[Test 4] Access /add/book with invalid token...');
    const badTokRes = await fetch(`${baseUrl}/add/book`, {
      method: 'POST',
      headers: { 'Authorization': 'Bearer invalid_jwt_signature_key' },
    });
    const badTokData = await badTokRes.json();
    console.log('Status:', badTokRes.status);
    console.log('Response:', badTokData);
    if (badTokRes.status !== 401 || badTokData.message !== 'Invalid token') {
      throw new Error('Expected 401 "Invalid token".');
    }
    console.log('✔ Protected route rejection (invalid token) test passed.');
    // Test 5: Access Protected Route with valid token but missing image
    console.log('\n[Test 5] Access /add/book with valid token but missing image...');
    const noImgRes = await fetch(`${baseUrl}/add/book`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${authToken}` },
    });
    const noImgData = await noImgRes.json();
    console.log('Status:', noImgRes.status);
    console.log('Response:', noImgData);
    if (noImgRes.status !== 400 || noImgData.message !== 'Image is required') {
      throw new Error('Expected 400 "Image is required".');
    }
    console.log('✔ Protected route validation (missing image) test passed.');
    // Test 6: Access Protected Route with valid token, valid text fields, and mock file
    console.log('\n[Test 6] Access /add/book with valid token and multipart data...');
    
    // Create a mock image file locally
    const dummyImagePath = './dummy_test_image.png';
    fs.writeFileSync(dummyImagePath, 'mock-image-png-binary-data');
    // Build FormData payload
    const formData = new FormData();
    formData.append('title', 'The Pragmatic Programmer');
    formData.append('author', 'Andrew Hunt');
    formData.append('genre', 'Software Development');
    formData.append('price', '39.99');
    
    // Convert local mock file to Blob and append
    const fileBuffer = fs.readFileSync(dummyImagePath);
    const fileBlob = new Blob([fileBuffer], { type: 'image/png' });
    formData.append('image', fileBlob, 'test_image.png');
    const addRes = await fetch(`${baseUrl}/add/book`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
      },
      body: formData,
    });
    const addData = await addRes.json();
    console.log('Status:', addRes.status);
    console.log('Response:', addData);
    // Clean up local mock image
    if (fs.existsSync(dummyImagePath)) {
      fs.unlinkSync(dummyImagePath);
    }
    if (addRes.status !== 201 || addData.message !== 'Book added successfully') {
      throw new Error('Add book test failed.');
    }
    
    // Assert that the image URL is returned and exists in response
    if (!addData.book.image) {
      throw new Error('Book image field not saved.');
    }
    console.log('✔ Book addition (multipart/form-data upload) test passed.');
    console.log('Saved Book Image path:', addData.book.image);
    console.log('\n=============================================');
    console.log('     ALL INTEGRATION TESTS PASSED SUCCESSFULLY!    ');
    console.log('=============================================\n');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ INTEGRATION TESTS FAILED:', error.message);
    process.exit(1);
  }
}, 2000);
