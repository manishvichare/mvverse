"""
app/utils/reading_time.py
Estimates minutes-to-read from blog post content, using an average adult
reading speed of ~200 words per minute.
"""

import re

WORDS_PER_MINUTE = 200


def estimate_reading_time(content: str) -> int:
    """Returns estimated reading time in whole minutes (minimum 1)."""
    plain_text = re.sub(r"[#*_`>\[\]()!-]", " ", content)  # strip common markdown symbols
    word_count = len(plain_text.split())
    minutes = max(1, round(word_count / WORDS_PER_MINUTE))
    return minutes
