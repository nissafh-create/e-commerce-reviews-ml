import re
import string

# --- English stop-words configuration ---
# Negation and intensity words are deliberately preserved because they carry critical sentiment polarity.
SENTIMENT_KEYWORDS = {
    "not", "no", "never", "nothing", "none", "neither", "nor",
    "very", "too", "more", "most", "good", "bad", "without", "don", "didn", "doesn", "isn", "wasn", "aren", "won", "couldn", "wouldn", "shouldn",
    # Keep French negation/intensity keywords too so existing unit tests stay compatible
    "pas", "ne", "non", "jamais", "rien", "aucun", "aucune",
    "tres", "très", "trop", "plus", "bien", "mal", "sans"
}

STOP_WORDS = {
    "the", "a", "an", "and", "or", "but", "if", "then", "else",
    "i", "me", "my", "myself", "we", "our", "ours", "you", "your", "yours",
    "he", "him", "his", "she", "her", "hers", "it", "its", "they", "them", "their",
    "this", "that", "these", "those", "am", "is", "are", "was", "were", "be", "been", "being",
    "have", "has", "had", "do", "does", "did", "at", "by", "for", "from", "in", "into",
    "of", "on", "to", "with", "as", "about", "so", "than", "such", "here", "there", "when", "where", "which", "who", "whom", "what"
} - SENTIMENT_KEYWORDS


def clean_text(text: str) -> str:
    """Clean and normalize review text for sentiment classification."""
    if not text or not isinstance(text, str):
        return ""

    # Convert to lowercase
    text = text.lower()

    # Remove URLs
    text = re.sub(r"https?://\S+|www\.\S+", " ", text)

    # Remove digits
    text = re.sub(r"\d+", " ", text)

    # Remove punctuation while preserving words and accented letters
    for punct in string.punctuation + "«»""''…—–":
        text = text.replace(punct, " ")

    # Tokenize and remove stop words (negations and intensity words are kept)
    tokens = text.split()
    filtered_tokens = [token for token in tokens if token not in STOP_WORDS and len(token) > 1]

    # Collapse multiple spaces into one
    return " ".join(filtered_tokens)
