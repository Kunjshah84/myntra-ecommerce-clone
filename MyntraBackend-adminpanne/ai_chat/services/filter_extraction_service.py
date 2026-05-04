import os
import json
from groq import Groq

from ai_chat.prompts.filter_prompt import FILTER_EXTRACTION_PROMPT

client = Groq(api_key=os.getenv("GROQ_API_KEY"))


def extract_filters(query: str):
    """
    Extract filters from user query using LLM
    """

    prompt = FILTER_EXTRACTION_PROMPT.replace("{query}", query)
    completion = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[
            {"role": "system", "content": "Extract filters for product search."},
            {"role": "user", "content": prompt}
        ],
        temperature=0
    )

    response = completion.choices[0].message.content.strip()

    try:
        filters = json.loads(response)
    except Exception:
        filters = {}

    return filters