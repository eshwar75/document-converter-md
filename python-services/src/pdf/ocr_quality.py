
import re


def analyze_ocr_quality(text: str) -> dict:
    """Identify possible OCR quality issues."""

    if not text or not text.strip():
        return {
            "status": "failed",
            "issues": ["Empty OCR output"],
            "metrics": {},
        }

    words = text.split()
    total_chars = len(text)
    total_words = len(words)

    # Detect unusually long words that may contain merged text.
    long_words = [
        word for word in words
        if len(word) > 25
    ]

    # Detect repeated characters.
    repeated_chars = re.findall(r"(.)\1{4,}", text)

    # Detect unusual character sequences.
    unusual_sequences = re.findall(
        r"[^\w\s.,;:!?(){}\[\]\"'/%$&+-]{3,}",
        text,
    )

    issues = []

    if long_words:
        issues.append("Possible merged words detected")

    if repeated_chars:
        issues.append("Repeated characters detected")

    if unusual_sequences:
        issues.append("Unusual character sequences detected")

    return {
        "status": "review_required" if issues else "passed",
        "issues": issues,
        "metrics": {
            "total_characters": total_chars,
            "total_words": total_words,
            "long_word_count": len(long_words),
            "repeated_character_count": len(repeated_chars),
            "unusual_sequence_count": len(unusual_sequences),
        },
    }
