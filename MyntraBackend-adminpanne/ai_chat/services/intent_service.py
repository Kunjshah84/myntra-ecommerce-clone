from groq import Groq
import os

from ai_chat.prompts.intent_prompt import INTENT_CLASSIFICATION_PROMPT

client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)


def detect_intent(query: str):
    """
    Detect the user intent using LLM.
    """

    prompt = INTENT_CLASSIFICATION_PROMPT.format(query=query)

    completion = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[
            {"role": "system", "content": "You classify user intent."},
            {"role": "user", "content": prompt}
        ],
        temperature=0
    )

    intent = completion.choices[0].message.content.strip().lower()

    allowed_intents = {
        "product_search",
        "cart",
        "order_status",
        "address",
        "profile",
        "general_chat",
        "document_search"
    }

    if intent not in allowed_intents:
        intent = "general_chat"
    # Like after worsds we are going to like change this to some message that we are do not show these type of the thigns..!

    return intent