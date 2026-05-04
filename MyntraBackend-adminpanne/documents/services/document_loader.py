from langchain_community.document_loaders import PyPDFLoader, TextLoader


def load_document(file_path, file_type):

    if file_type == "pdf":
        loader = PyPDFLoader(file_path)

    elif file_type == "txt":
        loader = TextLoader(file_path)

    else:
        raise ValueError("Unsupported file type")
    
    documents = loader.load()

    for doc in documents:
        doc.page_content = doc.page_content.replace("\x00", "")


    return documents