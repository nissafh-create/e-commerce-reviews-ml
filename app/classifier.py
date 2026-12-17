from transformers import pipeline

MODEL_NAME = "cardiffnlp/twitter-roberta-base-sentiment-latest"

LABEL_MAP = {
    "positive": "positif",
    "neutral": "neutre",
    "negative": "negatif",
}

# Global cached Transformer pipeline instance
_classifier = None


def load_model():
    """Load and cache the pretrained RoBERTa sentiment analysis pipeline."""
    global _classifier
    if _classifier is None:
        _classifier = pipeline(
            "sentiment-analysis",
            model=MODEL_NAME,
            top_k=None,
            truncation=True,
            max_length=512,
        )
    return _classifier


def predict_sentiment(text: str) -> tuple[str, float, dict[str, float]]:
    """Predict sentiment label, confidence score, and class probabilities for a given text."""
    classifier = load_model()
    raw_text = (text or "").strip()

    scores = classifier(raw_text)[0]

    prob_dict: dict[str, float] = {}
    for item in scores:
        mapped_label = LABEL_MAP.get(item["label"].lower(), item["label"].lower())
        prob_dict[mapped_label] = round(float(item["score"]), 4)

    best_label = max(prob_dict, key=prob_dict.get)
    confidence = prob_dict[best_label]

    return best_label, confidence, prob_dict
