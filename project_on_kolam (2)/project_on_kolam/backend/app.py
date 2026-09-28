from flask import Flask, request, jsonify
from flask_cors import CORS
import base64
from kolam_orchestrator import run_orchestrator
import os

app = Flask(__name__)
CORS(app)

@app.route('/api/analyze', methods=['POST'])
def analyze():
    if 'image' not in request.files:
        return jsonify({"error": "No image part in the request"}), 400
        
    file = request.files['image']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
        
    if file:
        image_data = file.read()
        b64_image = base64.b64encode(image_data).decode("utf-8")
        
        # Analyze using LangGraph Multi-Agent Orchestrator
        result = run_orchestrator(b64_image)
        
        if "error" in result:
            return jsonify(result), 500
            
        return jsonify(result)

if __name__ == '__main__':
    app.run(debug=False, port=5000)
