from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

from .models import Document, DocumentVector

from .services.document_loader import load_document
from .services.chunk_service import create_chunks
from .services.embedding_service import generate_embedding


@api_view(["POST"])
def upload_document(request):

    file = request.FILES.get("file")

    if not file:
        return Response(
            {"error": "No file uploaded"},
            status=status.HTTP_400_BAD_REQUEST
        )

    file_type = file.name.split(".")[-1]

    document = Document.objects.create(
        title=file.name,
        file=file,
        file_type=file_type,
        uploaded_by=request.user
    )

    # Load document
    docs = load_document(document.file.path, file_type)

    # Create chunks
    chunks = create_chunks(docs)

    # Store embeddings
    for chunk in chunks:

        content = chunk.page_content
        
        content_clean = content.replace("\x00", "")

        embedding = generate_embedding(content_clean)

        DocumentVector.objects.create(
            document=document,
            chunk_content=content_clean,
            embedding=embedding
        )

    return Response(
        {"message": "Document uploaded successfully"},
        status=status.HTTP_201_CREATED
    )