from flask import Flask, request, jsonify
from flask_cors import CORS
from transformers import pipeline, BlipProcessor, BlipForConditionalGeneration
from PIL import Image
import pytube
import torch
from xml.etree import ElementTree
from urllib.parse import urlparse
import traceback

# Initialize Flask app
\

app = Flask(__name__)
CORS(app)

# Load text summarisation model
summariser = pipeline("summarization", model="sshleifer/distilbart-cnn-12-6")

# Load image captioning model
caption_processor = BlipProcessor.from_pretrained("Salesforce/blip-image-captioning-base")
caption_model = BlipForConditionalGeneration.from_pretrained("Salesforce/blip-image-captioning-base")

# Utility: Smart summarisation with dynamic max/min length
def smart_summarise(text):
    word_count = len(text.split())
    max_len = min(130, int(word_count * 0.8))
    min_len = min(30, int(word_count * 0.4))
    if word_count < 40:
        max_len = 30
        min_len = 10
    return summariser(text, max_length=max_len, min_length=min_len, do_sample=False)[0]['summary_text']

def is_valid_youtube_url(url):
    parsed = urlparse(url)
    return parsed.netloc in ["www.youtube.com", "youtube.com", "youtu.be"]

# --- TEXT Summarisation ---
@app.route('/summarise', methods=['POST'])
def summarise_text():
    data = request.get_json()
    text = data.get('text', '')
    if not text:
        return jsonify({'summary': 'No text provided'}), 400
    summary = smart_summarise(text)
    return jsonify({'summary': summary})

# --- IMAGE Summarisation ---
@app.route('/summarise-image', methods=['POST'])
def summarise_image():
    if 'image' not in request.files:
        return jsonify({'summary': 'No image uploaded'}), 400
    image_file = request.files['image']
    image = Image.open(image_file).convert('RGB')
    inputs = caption_processor(images=image, return_tensors="pt")
    out = caption_model.generate(**inputs)
    caption = caption_processor.decode(out[0], skip_special_tokens=True)
    summary = smart_summarise(caption)
    return jsonify({'summary': summary})

# --- YOUTUBE Summarisation (subtitles-based only) ---
@app.route('/summarise-youtube', methods=['POST'])
def summarise_youtube():
    data = request.get_json()
    url = data.get('url', '')
    if not url:
        return jsonify({'summary': 'No URL provided'}), 400

    if not is_valid_youtube_url(url):
        return jsonify({'summary': 'Invalid YouTube URL'}), 400

    try:
        # Fetch YouTube video
        video = pytube.YouTube(url)
        print(video.captions)
        print("available captions: ")
        for c in video.captions:
            print(c.code)

        # Get English subtitles (auto-generated or manual)
        caption = video.captions.get_by_language_code('a.en') or video.captions.get_by_language_code('en')
        if not caption:
            return jsonify({'summary': 'No English subtitles found'}), 400

        # Parse XML captions
        from xml.etree import ElementTree
        xml_captions = caption.xml_captions
        root = ElementTree.fromstring(xml_captions)
        transcript = " ".join([node.text for node in root.iter('text') if node.text])
        if not transcript.strip():
            return jsonify({'summary': 'Captions are empty or corrupted'}), 400

        # Limit transcript length
        transcript = transcript[:1000]

        # Summarize transcript
        summary = smart_summarise(transcript)
        return jsonify({'summary': summary})

    except pytube.exceptions.PytubeError as e:
        return jsonify({'summary': f'Pytube Error: {str(e)}'}), 500
    except Exception as e:
        traceback.print_exc()
        return jsonify({'summary': f'Error: {str(e)}'}), 500

if __name__ == '__main__':
    app.run(debug=True)