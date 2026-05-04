// NEW COMPONENT: src/components/Admin/DocumentUpload.jsx
// (Place this in your Admin folder - same level as AdminSidebar.jsx)
import { useState, useRef } from "react";
import documentService from "../../services/documentService";
import { FiUpload, FiFile, FiAlertCircle } from "react-icons/fi";
import "./DocumentUpload.css"; // We'll create this below

const DocumentUpload = () => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [message, setMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const fileInputRef = useRef(null);

    // Only allow PDF & TXT
    const allowedTypes = [".pdf", ".txt"];

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const extension = `.${file.name.split(".").pop().toLowerCase()}`;
        if (!allowedTypes.includes(extension)) {
            setError("Only .pdf and .txt files are supported right now!");
            setSelectedFile(null);
            return;
        }

        setSelectedFile(file);
        setError("");
        setMessage("");
    };

    const handleDragOver = (e) => {
        e.preventDefault();
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const file = e.dataTransfer.files[0];
        if (!file) return;

        const extension = `.${file.name.split(".").pop().toLowerCase()}`;
        if (!allowedTypes.includes(extension)) {
            setError("Only .pdf and .txt files are supported right now!");
            return;
        }

        setSelectedFile(file);
        setError("");
        setMessage("");
    };

    const handleUpload = async () => {
        if (!selectedFile) {
            setError("Please select a file first");
            return;
        }

        setIsLoading(true);
        setError("");
        setMessage("");

        try {
            const result = await documentService.uploadDocument(selectedFile);
            setMessage("Document uploaded successfully! 🎉");
            setSelectedFile(null); // clear after success
            // Optional: you can refresh list later when you add document listing
        } catch (err) {
            setError(
                err.response?.data?.error ||
                "Upload failed. Please try again."
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="document-upload-page">
            <div className="upload-header">
                <h1>Upload Documents</h1>
                <p className="support-note">
                    Currently supporting only <strong>PDF</strong> and <strong>TXT</strong> files.
                    <br />
                    After upload, the document will be chunked + embedded automatically for your bot.
                </p>
            </div>

            <div
                className={`drop-zone ${selectedFile ? "has-file" : ""}`}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current.click()}
            >
                <FiUpload className="upload-icon" />
                <p className="drop-text">
                    {selectedFile
                        ? selectedFile.name
                        : "Drag & drop your file here or click to browse"}
                </p>
                <p className="supported-types">Supported: .pdf, .txt</p>
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept=".pdf,.txt"
                    style={{ display: "none" }}
                />
            </div>

            {selectedFile && (
                <div className="file-info">
                    <FiFile className="file-icon" />
                    <span>{selectedFile.name}</span>
                    <span className="file-size">
                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </span>
                </div>
            )}

            <button
                className="upload-btn"
                onClick={handleUpload}
                disabled={!selectedFile || isLoading}
            >
                {isLoading ? "Uploading & Embedding..." : "Upload Document"}
            </button>

            {message && <div className="success-msg">{message}</div>}
            {error && (
                <div className="error-msg">
                    <FiAlertCircle /> {error}
                </div>
            )}
        </div>
    );
};

export default DocumentUpload;