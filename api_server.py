"""
Flask API Server for Phishing Website Detection
Exposes ML model as REST API endpoint
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from datetime import datetime
import traceback

app = Flask(__name__, static_folder='.', static_url_path='')
CORS(app)  # Enable CORS for frontend requests

# ✅ Global variables for model and vectorizer
model = None
vectorizer = None
accuracy = 0.0
model_loaded = False  # Flag to track model loading status

def load_and_train_model():
    """Load dataset and train the ML model with balanced data"""
    global model, vectorizer, accuracy, model_loaded
    
    try:
        print("📊 Loading dataset...")
        df = pd.read_csv("url_dataset.csv")
        
        # Clean data
        df = df.dropna()
        
        print(f"📈 Dataset loaded: {len(df)} URLs")
        print(f"   - Legitimate: {len(df[df['type'] == 'legitimate'])}")
        print(f"   - Phishing: {len(df[df['type'] == 'phishing'])}")
        
        # Balance the dataset to avoid bias
        legitimate_df = df[df['type'] == 'legitimate']
        phishing_df = df[df['type'] == 'phishing']
        
        # Sample to balance (use the smaller class size for both)
        min_samples = min(len(legitimate_df), len(phishing_df))
        # Use a subset for faster training (max 20k per class to prevent Render timeout)
        sample_size = min(min_samples, 20000)
        
        legitimate_sample = legitimate_df.sample(n=sample_size, random_state=42)
        phishing_sample = phishing_df.sample(n=sample_size, random_state=42)
        
        # Combine balanced dataset
        balanced_df = pd.concat([legitimate_sample, phishing_sample])
        balanced_df = balanced_df.sample(frac=1, random_state=42).reset_index(drop=True)
        
        print(f"🔄 Balanced dataset: {len(balanced_df)} URLs")
        print(f"   - Legitimate: {len(balanced_df[balanced_df['type'] == 'legitimate'])}")
        print(f"   - Phishing: {len(balanced_df[balanced_df['type'] == 'phishing'])}")
        
        X = balanced_df['url']
        y = balanced_df['type']
        
        print("🔧 Training model...")
        # Feature extraction with better parameters
        vectorizer = TfidfVectorizer(max_features=5000, ngram_range=(1, 2))
        X_vec = vectorizer.fit_transform(X)
        
        # Train model
        from sklearn.model_selection import train_test_split
        from sklearn.metrics import accuracy_score, classification_report
        
        X_train, X_test, y_train, y_test = train_test_split(
            X_vec, y, test_size=0.2, random_state=42, stratify=y
        )
        
        model = LogisticRegression(max_iter=1000, random_state=42)
        model.fit(X_train, y_train)
        
        # Calculate accuracy
        y_pred = model.predict(X_test)
        accuracy = accuracy_score(y_test, y_pred)
        
        print(f"✅ Model trained successfully!")
        print(f"   Accuracy: {accuracy*100:.2f}%")
        print("\n📊 Classification Report:")
        print(classification_report(y_test, y_pred))
        
        model_loaded = True
        return True
        
    except FileNotFoundError as e:
        print(f"❌ Dataset file not found: {str(e)}")
        print("⚠️ Make sure 'url_dataset.csv' is in the same directory as api_server.py")
        return False
    except Exception as e:
        print(f"❌ Error loading model: {str(e)}")
        traceback.print_exc()
        model_loaded = False
        return False

@app.route('/api/predict', methods=['POST'])
def predict():
    """
    Predict if a URL is phishing or legitimate
    
    Request Body:
    {
        "url": "https://example.com"
    }
    
    Response:
    {
        "prediction": "legitimate" | "phishing",
        "timestamp": "2026-01-12T18:59:01",
        "url": "https://example.com"
    }
    """
    try:
        # Get URL from request
        data = request.get_json()
        
        if not data or 'url' not in data:
            return jsonify({
                'error': 'URL is required',
                'message': 'Please provide a URL in the request body'
            }), 400
        
        url = data['url'].strip()
        
        if not url:
            return jsonify({
                'error': 'Invalid URL',
                'message': 'URL cannot be empty'
            }), 400
        
        # Check if model is loaded
        if model is None or vectorizer is None or not model_loaded:
            return jsonify({
                'error': 'Model not loaded',
                'message': 'ML model is not initialized. The server may still be starting up.'
            }), 503
        
        # Make prediction
        url_vec = vectorizer.transform([url])
        pred = model.predict(url_vec)[0]
        
        # Format response
        prediction = "phishing" if pred.lower() == "phishing" else "legitimate"
        
        response = {
            'prediction': prediction,
            'url': url,
            'timestamp': datetime.now().isoformat()
        }
        
        return jsonify(response), 200
        
    except ValueError as e:
        # Handle validation errors specifically
        print(f"❌ Validation error: {str(e)}")
        return jsonify({
            'error': 'Validation error',
            'message': str(e)
        }), 400
    except Exception as e:
        print(f"❌ Prediction error: {str(e)}")
        traceback.print_exc()
        return jsonify({
            'error': 'Prediction failed',
            'message': 'An unexpected error occurred while processing your request.'
        }), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    status = 'healthy' if model_loaded else 'initializing'
    status_code = 200 if model_loaded else 503
    
    return jsonify({
        'status': status,
        'model_loaded': model_loaded,
        'accuracy': f"{accuracy*100:.2f}%" if accuracy > 0 else "N/A",
        'timestamp': datetime.now().isoformat()
    }), status_code

@app.route('/')
def home():
    """Serve the frontend index.html"""
    return app.send_static_file('index.html')

# Load and train model on startup
print("🚀 Initializing Phishing Detection System...")
try:
    success = load_and_train_model()
    if not success:
        print("⚠️ Model loading failed. Server will start but predictions will not work.")
        print("   Check the error messages above and ensure url_dataset.csv exists.")
except Exception as e:
    print(f"⚠️ Critical error during initialization: {str(e)}")
    print("   Server will start in degraded mode. Check logs for details.")

if __name__ == '__main__':
    print("🌐 Starting Flask development server on http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)
