# ✅ Step 1: Import Libraries
import streamlit as st
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score
import joblib

# ✅ Step 2: Load Dataset
# Make sure your CSV has two columns: 'url' and 'type'
df = pd.read_csv("url_dataset.csv")

# ✅ Step 3: Clean and Prepare Data
df = df.dropna()
df = df.sample(frac=1).reset_index(drop=True)

X = df['url']
y = df['type']

# ✅ Step 4: Feature Extraction
vectorizer = TfidfVectorizer(max_features=3000)
X_vec = vectorizer.fit_transform(X)

# ✅ Step 5: Split and Train Model
X_train, X_test, y_train, y_test = train_test_split(X_vec, y, test_size=0.2, random_state=42)
model = LogisticRegression()
model.fit(X_train, y_train)

# ✅ Step 6: Accuracy
y_pred = model.predict(X_test)
acc = accuracy_score(y_test, y_pred)

# ✅ Step 7: Streamlit UI
st.title("🔍 Fake URL Detection using Machine Learning")
st.write("This app detects whether a given URL is **Phishing** or **Legitimate** using Logistic Regression model.")

st.markdown(f"**Model Accuracy:** {acc*100:.2f}%")

# Input Box
url_input = st.text_input("Enter a URL to check:")

# Predict Button
if st.button("🔎 Predict"):
    if url_input:
        url_vec = vectorizer.transform([url_input])
        pred = model.predict(url_vec)[0]

        if pred.lower() == "phishing":
            st.error("⚠️ This is a **Phishing** URL!")
        else:
            st.success("✅ This is a **Legitimate** URL!")
    else:
        st.warning("Please enter a URL first!")

st.caption("Developed by Parthib Ghosh | Streamlit Deployment Ready 🌐")
