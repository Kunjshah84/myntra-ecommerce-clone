import os
import json
from groq import Groq
from django.core.serializers.json import DjangoJSONEncoder

client = Groq(api_key=os.getenv("GROQ_API_KEY"))


SYSTEM_PROMPT = """
You are an AI shopping assistant for an e-commerce platform.

Rules:
- Answer using the provided data only.
- Be helpful and concise.
- If product data is provided, recommend the products.
- If cart data is provided, explain the cart items clearly.
- If login is required, politely ask the user to login.
- If the feature is unavailable, say it will be available soon.
- And if possible the make the ans in proper formate..! 
"""


def generate_ai_response(question, tool_data, history_messages):
    tool_data_text = json.dumps(tool_data, indent=2 ,cls=DjangoJSONEncoder)

    messages = [{"role": "system", "content": SYSTEM_PROMPT}]

    messages.extend(history_messages)

    messages.append({
        "role": "user",
        "content": f"""
User Question:
{question}

Relevant Data:
{tool_data_text}

Generate the best helpful response.
"""
    })

    completion = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=messages,
        temperature=0.3
    )

    return completion.choices[0].message.content.strip()     