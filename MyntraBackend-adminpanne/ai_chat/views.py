# ai_chat/views.py
# Create or update views.py (assuming Django REST Framework with APIView, and JWT auth)

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
# from rest_framework_simplejwt.authentication import JWTAuthentication 
# from .services.llm_service import detect_relevant_tables, fetch_data_from_tables, generate_response
import uuid
from .models import ChatSession , ChatMessage
from rest_framework_simplejwt.authentication import JWTAuthentication
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .models import ChatSession, ChatMessage
import json

# class AIChatView(APIView):
#     authentication_classes = [JWTAuthentication]  
#     permission_classes = [] 

#     def post(self, request):
                
#         question = request.data.get('question')
#         session_id = request.data.get('session_id')
        
#         if not question or not session_id:
#             return Response({"error": "Question and session_id are required."}, status=status.HTTP_400_BAD_REQUEST)
        
#         try:
#             session = ChatSession.objects.get(session_id=uuid.UUID(session_id))
#         except (ChatSession.DoesNotExist, ValueError):
#             session = ChatSession.objects.create(session_id=uuid.UUID(session_id))
        
#         user = request.user if request.user.is_authenticated else None
#         # print(user)
#         is_logged_in = user is not None
#         if user and not session.user:
#             session.user = user
#             session.save()
        
#         ChatMessage.objects.create(session=session, role='user', content=question)
        
#         messages = ChatMessage.objects.filter(session=session).order_by('created_at')[:10]
#         conversation_text = "\n".join([f"{m.role.upper()}: {m.content}" for m in messages])
        
#         history_messages = []
#         for m in messages:
#             role = m.role
#             if role in ('ai', 'AI', 'assistant', 'Assistant', 'bot'):
#                 role = 'assistant'
#             elif role in ('user', 'User', 'human'):
#                 role = 'user'
#             history_messages.append({"role": role, "content": m.content})        
#         tables = detect_relevant_tables(conversation_text)
        
#         data_context = fetch_data_from_tables(tables, user=user)

#         ai_response = generate_response(data_context, is_logged_in, history_messages)
        
#         ChatMessage.objects.create(session=session, role='assistant', content=ai_response)
        
#         return Response({"response": ai_response})

# This is the older one for the referance 

from ai_chat.services.intent_service import detect_intent
from ai_chat.services.filter_extraction_service import extract_filters
from ai_chat.services.product_search_service import search_products
from ai_chat.services.llm_response_service import generate_ai_response
from ai_chat.tools.cart_tools import view_cart
from ai_chat.tools.order_tools import view_orders
from ai_chat.tools.address_tools import view_addresses
from ai_chat.tools.document_search import search_documents
from ai_chat.tools.image_search import image_similarity_search


class AIChatView(APIView):

    authentication_classes = [JWTAuthentication]
    permission_classes = []

    def post(self, request):

        question = request.data.get("question")
        session_id = request.data.get("session_id")
        image_base64 = request.data.get("image")  

        if not question or not session_id:
            return Response(
                {"error": "Question and session_id are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            session = ChatSession.objects.get(session_id=uuid.UUID(session_id))
        except (ChatSession.DoesNotExist, ValueError):
            session = ChatSession.objects.create(session_id=uuid.UUID(session_id))

        user = request.user if request.user.is_authenticated else None

        if user and not session.user:
            session.user = user
            session.save()

        if image_base64:
        
            similar_products = image_similarity_search(image_base64)
            
            tool_data = {
                "type": "image_search",
                "products": similar_products
            }
            
            # Generate response using LLM
            ai_response = generate_ai_response(
                "Show me similar products and i have given the image",
                tool_data,
                [] 
            )
            
            return Response({"response": ai_response})

        ChatMessage.objects.create(session=session, role="user", content=question)

        messages = ChatMessage.objects.filter(session=session).order_by("created_at")[:10]

        history_messages = []
        for m in messages:
            role = m.role

            if role in ("ai", "assistant", "bot"):
                role = "assistant"
            elif role in ("user", "human"):
                role = "user"

            history_messages.append({
                "role": role,
                "content": m.content
            })

        intent = detect_intent(question)
        # print("Detected Intent:", intent)

        tool_data = {}

        if intent == "product_search":

            filters = extract_filters(question)

            products = search_products(question, filters)

            tool_data = {
                "type": "product_search",
                "products": products
            }

        elif intent == "cart":

            cart_data = view_cart(user)

            tool_data = {
                "type": "cart",
                "cart": cart_data
            }

        elif intent == "order_status":

            order_data = view_orders(user)

            tool_data = {
                "type": "orders",
                "orders": order_data
            }

        elif intent == "address":

            address_data = view_addresses(user)

            tool_data = {
                "type": "addresses",
                "addresses": address_data
            }

        elif intent == "profile":

            tool_data = {
                "type": "login_required",
                "message": "Please login to access this information."
            }

        # ---This is for the question from the document that is uploaded by the Admin..!!
        elif intent == "document_search":

            context = search_documents(question)

            tool_data = {
                "type": "document_search",
                "context": context
            }

        else:

            tool_data = {
                "type": "coming_soon",
                "message": "General chat feature will be available soon."
            }

        ai_response = generate_ai_response(
            question,
            tool_data,
            history_messages
        )

        ChatMessage.objects.create(
            session=session,
            role="assistant",
            content=ai_response
        )

        return Response({"response": ai_response})

class MapSessionView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        session_id = request.data.get('session_id')
        
        if not session_id:
            return Response({"error": "session_id is required."}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            session = ChatSession.objects.get(session_id=uuid.UUID(session_id))
            if session.user:
                return Response({"message": "Session already mapped."}, status=status.HTTP_200_OK)
            session.user = request.user
            session.save()
            return Response({"message": "Session mapped successfully."})
        except ChatSession.DoesNotExist:
            return Response({"error": "Session not found."}, status=status.HTTP_404_NOT_FOUND)
        except ValueError:
            return Response({"error": "Invalid session_id."}, status=status.HTTP_400_BAD_REQUEST)

# This is like going to create the chat or gonna return the chat to the front end |# ai_chat/views.py

def get_chat_history(request, session_id):
    try:
        session = ChatSession.objects.get(session_id=session_id)
        messages = session.messages.all()

        data = [
            {
                "role": msg.role,
                "content": msg.content,
                "created_at": msg.created_at
            }
            for msg in messages
        ]

        return JsonResponse({
            "session_id": str(session.session_id),
            "messages": data
        })

    except ChatSession.DoesNotExist:
        return JsonResponse({
            "error": "Session not found"
        }, status=404)