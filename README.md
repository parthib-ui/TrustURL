# 🔐 Phishing Website Detection System

**Academic Project | Machine Learning | Web Development**

A professional phishing detection web application powered by machine learning. This system analyzes URLs and identifies potential phishing websites using a trained ML model with a modern, premium dark UI.

---

## 📋 Project Overview

This application consists of:
- **Frontend**: Modern dark-themed web interface with gradient effects
- **Backend**: Flask REST API server
- **ML Model**: Logistic Regression trained on phishing URL dataset
- **Features**: Real-time scanning, result history, error handling

---

## 🏗️ Architecture

```
phising_app/
├── index.html          # Main frontend UI
├── styles.css          # Premium dark theme styles
├── script.js           # Frontend logic & API integration
├── api_server.py       # Flask API server (connects ML model)
├── app.py             # Original Streamlit app (optional)
├── url_dataset.csv    # Training dataset
├── requirements.txt   # Python dependencies
└── README.md          # This file
```

---

## 🚀 Setup Instructions

### Prerequisites
- Python 3.8 or higher
- Modern web browser (Chrome, Firefox, Edge)
- Internet connection (for Google Fonts)

### Step 1: Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 2: Start the API Server

```bash
python api_server.py
```

You should see:
```
🚀 Starting Phishing Detection API Server...
📊 Loading dataset...
🔧 Training model...
✅ Model trained successfully! Accuracy: XX.XX%
🌐 Starting Flask server on http://localhost:5000
```

**⚠️ IMPORTANT**: Keep this terminal window open. The API server must be running for the web app to work.

### Step 3: Open the Web Application

1. Open `index.html` in your web browser
2. You can either:
   - Double-click the file
   - Right-click → Open with → Chrome/Firefox
   - Use a local server (optional): `python -m http.server 8000`

---

## 💻 How to Use

### 1. Scan a URL
- Enter any website URL in the input field (e.g., `https://google.com`)
- Click **"Scan Website"** button
- Wait for the AI analysis (usually takes 1-2 seconds)

### 2. View Results
- **🟢 Green Card**: Website is SAFE (Legitimate)
- **🔴 Red Card**: Website is SUSPICIOUS (Phishing)

### 3. Check History
- All scanned URLs are saved in the "Recent Scans" section
- History persists in your browser (localStorage)
- Maximum 10 recent scans are kept

---

## 🔧 Configuration

### Change API Endpoint

If you run the API server on a different port or host, update `script.js`:

```javascript
const API_CONFIG = {
    baseUrl: 'http://localhost:5000',  // ← Change this
    endpoints: {
        predict: '/api/predict',
        health: '/api/health'
    }
};
```

### Adjust History Limit

To change how many scans are saved:

```javascript
const MAX_HISTORY_ITEMS = 10;  // ← Change this number
```

---

## 📡 API Documentation

### Endpoint: `POST /api/predict`

**Request:**
```json
{
  "url": "https://example.com"
}
```

**Response (Legitimate):**
```json
{
  "prediction": "legitimate",
  "url": "https://example.com",
  "timestamp": "2026-01-12T18:59:01"
}
```

**Response (Phishing):**
```json
{
  "prediction": "phishing",
  "url": "https://suspicious-site.com",
  "timestamp": "2026-01-12T18:59:01"
}
```

**Error Response:**
```json
{
  "error": "Error type",
  "message": "Detailed error message"
}
```

### Endpoint: `GET /api/health`

Check if API server is running and model is loaded.

**Response:**
```json
{
  "status": "healthy",
  "model_loaded": true,
  "accuracy": "XX.XX%",
  "timestamp": "2026-01-12T18:59:01"
}
```

---

## 🧠 Machine Learning Model

### Algorithm
- **Model**: Logistic Regression
- **Feature Extraction**: TF-IDF Vectorizer (3000 features)
- **Training Split**: 80% train, 20% test
- **Input**: Raw URL string
- **Output**: Binary classification (phishing/legitimate)

### Accuracy
The model accuracy is calculated during training and displayed in the API server logs. Typical accuracy ranges from 85-95% depending on the dataset quality.

---

## 🎨 UI Features

### Design Elements
- ✅ Dark background with purple/blue gradient glow
- ✅ Glassmorphism cards with backdrop blur
- ✅ Smooth animations and hover effects
- ✅ Responsive design (mobile-friendly)
- ✅ Professional typography (Inter font)
- ✅ Color-coded results (green/red)
- ✅ Loading states and error handling

### Browser Compatibility
- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support
- Mobile browsers: ✅ Responsive design

---

## 🛡️ Error Handling

The application handles the following errors gracefully:

1. **Empty URL**: Shows validation error
2. **Invalid URL format**: Shows format error
3. **API server offline**: Shows connection error
4. **Network timeout**: Shows timeout error
5. **Invalid API response**: Shows parsing error

All errors are displayed in a user-friendly red alert box.

---

## 📊 Testing

### Test Cases

1. **Legitimate Website**
   ```
   URL: https://google.com
   Expected: Green "SAFE" result
   ```

2. **Suspected Phishing Pattern**
   ```
   URL: http://paypal-login-verify.xyz
   Expected: Red "SUSPICIOUS" result
   ```

3. **Error Handling**
   ```
   - Empty input: Validation error
   - Invalid format: Format error
   - Server offline: Connection error
   ```

### Manual Testing Checklist
- [ ] API server starts without errors
- [ ] Web page loads correctly
- [ ] URL input validates properly
- [ ] Scan button triggers request
- [ ] Loading state shows during scan
- [ ] Results display correctly
- [ ] History updates after scan
- [ ] History persists on page reload
- [ ] Responsive design works on mobile

---

## 🚨 Troubleshooting

### Issue: "Failed to scan URL. Please check if the API server is running."

**Solution**: 
1. Make sure you started the API server: `python api_server.py`
2. Check if port 5000 is available
3. Look for errors in the API server terminal

### Issue: CORS Error in Browser Console

**Solution**: 
- Already handled by `flask-cors` in `api_server.py`
- If issue persists, check browser security settings

### Issue: Model Accuracy is Low

**Solution**:
- Check `url_dataset.csv` quality
- Ensure dataset has balanced samples
- Consider using more advanced models (SVM, Random Forest)

### Issue: History Not Saving

**Solution**:
- Check browser localStorage is enabled
- Clear browser cache and try again
- Use browser in normal mode (not incognito)

---

## 📁 File Descriptions

| File | Purpose |
|------|---------|
| `index.html` | Main web page structure |
| `styles.css` | All styling, animations, dark theme |
| `script.js` | Frontend logic, API calls, history |
| `api_server.py` | Flask REST API, ML model integration |
| `app.py` | Original Streamlit version (optional) |
| `url_dataset.csv` | Training data for ML model |
| `requirements.txt` | Python package dependencies |

---

## 🎓 Academic Notes

### For Presentation
- Emphasize the **clean architecture** (separation of frontend/backend)
- Highlight **professional UI/UX** design
- Mention **error handling** and **user experience**
- Show **real-time ML integration** with API

### For Placement Interviews
- Discuss **REST API design** principles
- Explain **TF-IDF feature extraction** approach
- Talk about **scalability** (easy to swap ML models)
- Mention **security** considerations (input validation)

### Project Strengths
✅ Clean, maintainable code  
✅ Professional, modern UI  
✅ Real ML integration (no fake logic)  
✅ Proper error handling  
✅ Good documentation  
✅ Scalable architecture  

---

## 🔄 Future Enhancements (Optional)

- [ ] Add URL preview/screenshot
- [ ] Implement user authentication
- [ ] Add database for persistent history
- [ ] Deploy to cloud (Heroku, AWS)
- [ ] Add more ML features (domain age, SSL cert)
- [ ] Implement batch URL scanning
- [ ] Add export history as CSV
- [ ] Create admin dashboard

---

## 👨‍💻 Developer

**Parthib Ghosh**  
Final Year Academic Project  
Machine Learning | Web Development

---

## 📄 License

This project is for academic purposes only.

---

## ✅ Quick Start Checklist

1. [ ] Install dependencies: `pip install -r requirements.txt`
2. [ ] Start API server: `python api_server.py`
3. [ ] Open `index.html` in browser
4. [ ] Test with a URL: `https://google.com`
5. [ ] Verify result is displayed
6. [ ] Check history section updates

**🎉 You're all set! Happy scanning!**
