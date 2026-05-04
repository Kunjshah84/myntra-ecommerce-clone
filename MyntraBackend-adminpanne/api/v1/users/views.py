from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import CustomTokenObtainPairSerializer
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError

from .serializers import (
    RegisterSerializer,
    CustomTokenObtainPairSerializer
)

from user.services import UserService


from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes

class RegisterView(APIView):

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # Create user
        user = UserService.create_user(serializer.validated_data)

        # Generate tokens
        token_serializer = CustomTokenObtainPairSerializer(
            data={
                "email": request.data.get("email"),
                "password": request.data.get("password"),
            }
        )
        token_serializer.is_valid(raise_exception=True)

        # 🔥 Create full name safely
        full_name = f"{user.first_name} {user.last_name}".strip()

        user_data = {
            "id": user.id,
            "email": user.email,
            "full_name": full_name,
        }

        return Response({
            "message": "User registered successfully",
            "user": user_data,
            "refresh": token_serializer.validated_data["refresh"],
            "access": token_serializer.validated_data["access"],
        }, status=status.HTTP_201_CREATED)

    
class LoginView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data["refresh"]
            token = RefreshToken(refresh_token)
            token.blacklist()

            return Response(
                {"message": "Logout successful"},
                status=status.HTTP_205_RESET_CONTENT
            )

        except KeyError:
            return Response(
                {"error": "Refresh token required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        except TokenError:
            return Response(
                {"error": "Invalid or expired token"},
                status=status.HTTP_400_BAD_REQUEST
            )
            
@api_view(['GET'])
@permission_classes([IsAuthenticated])    
def verify_role(req):
    user=req.user
    return Response({'role' : user.role},status=status.HTTP_200_OK)
    



