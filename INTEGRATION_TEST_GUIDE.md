# D.E.K.O.R AI Integration Test Guide

## Overview
This guide will help you test the integrated AI chatbot with your React Native DecorMate app and trained backend model.

## Prerequisites

### 1. Backend Setup
Make sure your trained chatbot backend is running:

```bash
cd C:\Users\adwai\Documents\CapstoneDecorMate\Backend-Dekor
python app.py
```

The backend should be running on `http://localhost:5000`

### 2. Database Setup
Ensure your MongoDB database has sample products:

```bash
cd C:\Users\adwai\Documents\CapstoneDecorMate\Backend-Dekor
python demo_data/sample_products.py
```

### 3. Network Configuration
Update the IP address in your React Native app:

1. Find your local IP address:
   ```bash
   ipconfig
   ```
   Look for your IPv4 address (e.g., 192.168.1.xxx or 10.0.0.xxx)

2. Update the IP in `app/services/productService.ts`:
   ```typescript
   const API_BASE_URL = 'http://YOUR_IP_HERE:5000';
   ```

## Testing Features

### 1. AI-Powered Text Chat
**Test Steps:**
1. Open the D.E.K.O.R chat in your React Native app
2. Type messages like:
   - "I need a modern sofa for my living room"
   - "What colors would work best with gray walls?"
   - "Show me bedroom furniture under ₹50,000"
   - "I'm decorating a small apartment, any tips?"

**Expected Results:**
- AI responds with furniture expertise
- Product recommendations appear with "View Furniture Suggestions" button
- Responses include styling tips and follow-up suggestions
- Database products are shown instead of static data

### 2. Image Analysis & Room Recognition
**Test Steps:**
1. Tap the camera/image button in chat
2. Take a photo or select an image of a room
3. Add a message like "Analyze this room and suggest furniture"
4. Send the image

**Expected Results:**
- AI analyzes the image using OpenAI Vision
- Detailed room analysis appears (style, colors, lighting)
- Specific furniture recommendations based on the room
- Products link to your database items
- Enhanced metadata shows image was processed by AI

### 3. Database Product Integration
**Test Steps:**
1. When furniture suggestions appear, tap "View Furniture Suggestions"
2. Browse the recommended products
3. Tap on individual products to see details

**Expected Results:**
- Real products from your MongoDB database
- Proper pricing in Indian Rupees (₹)
- Product images, descriptions, and features
- AI-generated styling tips for each product
- Links to product pages (decormate:// scheme)

### 4. Enhanced Furniture Consultation
**Test Steps:**
1. Tap the furniture/cube button in chat
2. Select different room categories
3. Ask for specific advice

**Expected Results:**
- AI-powered responses instead of static templates
- Dynamic product recommendations based on your query
- Personalized suggestions based on room type and budget

## Troubleshooting

### Backend Connection Issues
**Symptoms:** 
- "Having trouble connecting" messages
- Fallback to static data
- Network errors in console

**Solutions:**
1. Verify backend is running: `curl http://localhost:5000/api`
2. Check IP address configuration
3. Ensure phone/emulator can reach the backend
4. Check firewall settings

### Database Issues
**Symptoms:**
- No product recommendations
- Empty furniture suggestions
- MongoDB connection errors

**Solutions:**
1. Verify MongoDB is running
2. Run the sample data script again
3. Check database connection in backend logs
4. Ensure proper collection names (products, user_preferences)

### Image Processing Issues
**Symptoms:**
- Image analysis fails
- Fallback to simulated room detection
- "Unable to analyze image" messages

**Solutions:**
1. Check OpenAI API key in backend `.env`
2. Verify internet connection for API calls
3. Ensure image is in supported format (JPG, PNG)
4. Check backend logs for Vision API errors

## Performance Testing

### 1. Response Times
- Text chat should respond within 2-3 seconds
- Image analysis should complete within 10-15 seconds
- Product loading should be near-instant

### 2. Error Handling
- Test with no internet connection
- Test with invalid images
- Test with very long messages

### 3. Memory Usage
- Monitor app performance during extended chat sessions
- Check for memory leaks with image uploads
- Verify proper cleanup of resources

## Success Criteria

### Core Functionality ✅
- [ ] AI responds to text queries with furniture expertise
- [ ] Image analysis provides detailed room insights
- [ ] Database products appear in recommendations
- [ ] Product links work correctly
- [ ] Chat history persists between sessions

### Enhanced Features ✅
- [ ] AI-generated styling tips appear
- [ ] Follow-up suggestions are relevant
- [ ] Room analysis includes specific details (colors, lighting, style)
- [ ] Product recommendations match room analysis
- [ ] Error handling provides meaningful feedback

### Performance ✅
- [ ] Responses are timely (< 5 seconds for most queries)
- [ ] App remains responsive during AI processing
- [ ] Images load quickly in product suggestions
- [ ] No crashes or freezes during normal use

## Deployment Notes

### Production Considerations
1. **API Endpoints:** Update to production URLs
2. **Security:** Implement proper authentication
3. **Caching:** Add product caching for better performance
4. **Analytics:** Track user interactions and AI response quality
5. **Monitoring:** Set up error tracking and performance monitoring

### Environment Variables
Make sure to set up proper environment variables:
```
EXPO_PUBLIC_API_BASE_URL=your-production-api
EXPO_PUBLIC_OPENAI_API_KEY=your-openai-key
EXPO_PUBLIC_MONGO_URI=your-mongo-connection
```

## Next Steps

After successful testing:
1. **User Feedback Integration:** Add rating system for AI responses
2. **Personalization:** Implement user preference learning
3. **Advanced Features:** Add AR visualization, 3D room planning
4. **Performance Optimization:** Implement response caching
5. **Analytics Dashboard:** Track AI effectiveness and user satisfaction

---

## Support

If you encounter issues during testing:
1. Check the backend logs: `tail -f logs/app.log`
2. Enable React Native debugging: Flipper or React DevTools
3. Monitor network requests in the development tools
4. Review the integration guide for missed steps

Happy testing! 🚀
