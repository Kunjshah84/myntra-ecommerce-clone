# # ai_chat/services/llm_service.py

# import os
# import json
# import uuid
# from groq import Groq
# from django.core.exceptions import ObjectDoesNotExist

# # Import your prompt constants
# from . import prompt_templates

# # ── CHANGE THESE IMPORTS TO MATCH YOUR ACTUAL APP NAMES ────────────────────────────────
# # Most important fix: replace 'users' with the real app name where your User model lives
# # Common options: accounts, authentication, core, user, etc.
# # Example: from accounts.models import User
# from user.models import User           # ← ← ← CHANGE THIS LINE to your correct app
# from addresses.models import Address
# from categoryes.models import Category     # note: 'categoryes' — is this correct spelling?
# from products.models import Product
# from cart.models import Cart, CartItem
# from orders.models import Order, OrderItem

# def get_client():
#     api_key = os.getenv("GROQ_API_KEY")
#     if not api_key:
#         raise ValueError("GROQ_API_KEY is not set in environment variables.")
#     return Groq(api_key=api_key)

# def detect_relevant_tables(conversation_text):
#     client = get_client()
#     system_prompt = prompt_templates.TABLE_DETECTION_SYSTEM_PROMPT
#     user_prompt = f"Conversation:\n{conversation_text}"
    
#     response = client.chat.completions.create(
#         model="llama-3.1-8b-instant",
#         messages=[
#             {"role": "system", "content": system_prompt},
#             {"role": "user", "content": user_prompt}
#         ],
#         temperature=0.5,
#         top_p=0.9,
#         max_tokens=180,
#         frequency_penalty=0.3,
#         presence_penalty=0.1,   
#     )
    
#     try:
#         tables = json.loads(response.choices[0].message.content.strip())
#         if not isinstance(tables, list):
#             tables = []
#     except (json.JSONDecodeError, AttributeError):
#         tables = []
    
#     return tables

# def generate_response(data_context, is_logged_in, history_messages):
#     client = get_client()
    
#     # Inject login status into the system prompt
#     login_status = (
#         "The user IS currently logged in. You have access to their personal data (cart, orders, addresses, etc.). "
#         "Do NOT say 'please log in'. Use the provided data_context to answer accurately."
#         if is_logged_in
#         else
#         "The user is NOT logged in. "
#         "If the question asks about personal data (my cart, my orders, my addresses, my profile...), "
#         "reply ONLY with: 'Please log in to view your personal orders, cart or account information.' "
#         "Do not provide any personal data in this case."
#     )
    
#     # Build full system prompt with login status + data context
#     full_system_prompt = prompt_templates.RESPONSE_GENERATION_SYSTEM_PROMPT.format(data_context=data_context)
#     full_system_prompt = f"""
#     {full_system_prompt}

#     {login_status}

#     When talking about orders, mention status (placed / cancelled), date, total amount, payment method, and items if available.
#     When talking about cart, mention items, quantities, prices if available.
#     """

#     # Build the full message array: system + history + (latest user question is already in history)
#     messages = [
#         {"role": "system", "content": full_system_prompt},
#     ] + history_messages

#     response = client.chat.completions.create(
#         model="llama-3.1-8b-instant",
#         messages=messages,
#         temperature=0.5,
#         top_p=0.9,
#         max_tokens=300,
#         frequency_penalty=0.3,
#         presence_penalty=0.1,
#     )
    
#     return response.choices[0].message.content.strip()

# def fetch_data_from_tables(tables, user=None):
#     data = {}
#     print(user)

#     for table in set(tables):  # avoid duplicate queries
#         # Public / general data (no user needed)
#         if table == "Product":
#             data["products"] = list(Product.objects.values(
#                 'name', 'category__name', 'price', 'stock', 'image'
#             ))

#         elif table == "Category":
#             data["categories"] = list(Category.objects.values(
#                 'name', 'parent__name', 'description'
#             ))

#         # ── User-specific ────────────────────────────────────────────────────────────────
#         elif table == "User" and user:
#             data["user"] = {
#                 "full_name": user.full_name,
#                 "email": user.email,
#                 "phone": user.phone,
#                 "role": user.role
#             }

#         elif table == "Address" and user:
#             data["addresses"] = list(Address.objects.filter(user=user).values(
#                 'full_name', 'address_line1', 'address_line2', 'city', 'state', 'postal_code', 'is_default'
#             ))

#         elif table == "Cart" and user:
#             # print("yes")
#             try:
#                 cart = Cart.objects.get(user=user)
#                 data["cart"] = {
#                     "created_at": cart.created_at.isoformat()
#                 }
#             except ObjectDoesNotExist:
#                 data["cart"] = None

#         elif table == "CartItem" and user:
#             try:
#                 cart = Cart.objects.get(user=user)
#                 data["cart_items"] = list(CartItem.objects.filter(cart=cart).values(
#                     'product__name', 'product__image', 'quantity', 'price_at_time'
#                 ))
#             except ObjectDoesNotExist:
#                 data["cart_items"] = []

#         elif table == "Order" and user:
#             orders = Order.objects.filter(user=user).order_by('-created_at')[:10]
#             print("this is the order")
#             print(orders)
#             data["orders"] = [
#                 {
#                     "id": o.id,
#                     "total_amount": float(o.total_amount),
#                     "status": o.status,
#                     "payment_method": o.payment_method,
#                     "created_at": o.created_at.isoformat(),
#                     "address": o.address.city if o.address else "N/A"
#                 }
#                 for o in orders
#             ]

#         elif table == "OrderItem" and user:
#             recent_orders = Order.objects.filter(user=user).order_by('-created_at')[:5]
#             items = OrderItem.objects.filter(order__in=recent_orders).select_related('product', 'order')
#             data["order_items"] = [
#                 {
#                     "order_id": item.order.id,
#                     "product_name": item.product.name if item.product else "[Deleted product]",
#                     "quantity": item.quantity,
#                     "price": float(item.price)
#                 }
#                 for item in items
#             ]

#     # Convert to JSON string safely
#     return json.dumps(data, ensure_ascii=False, default=str)