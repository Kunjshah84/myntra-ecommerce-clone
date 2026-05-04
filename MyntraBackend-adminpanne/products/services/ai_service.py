import os
from groq import Groq

def get_client():
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise ValueError("GROQ_API_KEY is not set in environment variables.")
    return Groq(api_key=api_key)

def generate_product_description(data):
    client = get_client()
    print("yes in the function")

    system_prompt = (
        "You are a professional ecommerce copywriter. "
        "Generate concise, persuasive product descriptions. "
        "Use the provided features only. "
        "Do not invent features. Keep under 120 words."
    )

    user_prompt = f"""
    Product Name: {data['name']}
    Category: {data['category']}
    Price: ₹{data['price']}
    Discount: {data.get('discount_percent', 0)}%
    Stock: {data['stock']}
    Featured: {data.get('is_featured', False)}

    Product Features:
    {data['features']}

    Write a compelling product description using the features above.
    """

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ],
        temperature=0.5,
        top_p=0.9,
        max_tokens=180,
        frequency_penalty=0.3,
        presence_penalty=0.1,
    )

    return response.choices[0].message.content.strip()