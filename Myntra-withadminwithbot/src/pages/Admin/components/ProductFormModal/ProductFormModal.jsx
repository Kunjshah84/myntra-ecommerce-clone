// src/pages/Admin/components/ProductFormModal/ProductFormModal.jsx
import { useState, useEffect, useCallback } from "react";
import {
  MdClose,
  MdCloudUpload,
  MdDelete,
  MdImage,
  MdAutoAwesome,
  MdContentCopy,
  MdCheck,
} from "react-icons/md";
import "./ProductFormModal.css";
import { generateProductDescription } from "../../../../services/adminService";

const ProductFormModal = ({
  mode = "add",
  initialData = null,
  categories = [],
  onClose,
  onSubmit,
  onGenerateAIPrompt,
  isLoading = false,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    price: "",
    discount_percent: "0",
    stock: "",
    is_available: true,
    is_featured: false,
    features: "",
    image: null,
  });

  const [imagePreview, setImagePreview] = useState(null);

  const [errors, setErrors] = useState({});

  const [touched, setTouched] = useState({});

  const [aiPrompt, setAiPrompt] = useState("");
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [aiError, setAiError] = useState("");
  const [copied, setCopied] = useState(false);

  const [cloudinaryUrl, setCloudinaryUrl] = useState("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const handleClose = useCallback(() => {
    if (!isLoading && !isGeneratingAI) {
      onClose();
    }
  }, [isLoading, isGeneratingAI, onClose]);

  useEffect(() => {
    if (mode === "edit" && initialData) {
      setFormData({
        name: initialData.name || "",
        category: initialData.category || "",
        price: initialData.price || "",
        discount_percent: initialData.discount_percent || "0",
        stock: initialData.stock || "",
        is_available: initialData.is_available ?? true,
        is_featured: initialData.is_featured ?? false,
        features: initialData.features || "",
        image: null,
      });

      if (initialData.image) {
        setImagePreview(initialData.image);
      }

      if (initialData.ai_prompt) {
        setAiPrompt(initialData.ai_prompt);
      }
    }
  }, [mode, initialData]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, []);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape" && !isLoading && !isGeneratingAI) {
        handleClose();
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [handleClose, isLoading, isGeneratingAI]);

  const calculateDiscountedPrice = () => {
    const price = parseFloat(formData.price) || 0;
    const discount = parseFloat(formData.discount_percent) || 0;
    const discountedPrice = price - (price * discount) / 100;
    return discountedPrice.toFixed(2);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Product name is required";
    } else if (formData.name.length < 3) {
      newErrors.name = "Name must be at least 3 characters";
    } else if (formData.name.length > 100) {
      newErrors.name = "Name must be less than 100 characters";
    }

    if (!formData.category) {
      newErrors.category = "Please select a category";
    }

    if (!formData.price) {
      newErrors.price = "Price is required";
    } else if (isNaN(formData.price) || parseFloat(formData.price) <= 0) {
      newErrors.price = "Price must be a positive number";
    } else if (parseFloat(formData.price) > 999999.99) {
      newErrors.price = "Price is too high";
    }

    const discount = parseFloat(formData.discount_percent);
    if (isNaN(discount) || discount < 0 || discount > 100) {
      newErrors.discount_percent = "Discount must be between 0 and 100";
    }

    if (formData.stock === "") {
      newErrors.stock = "Stock quantity is required";
    } else if (isNaN(formData.stock) || parseInt(formData.stock) < 0) {
      newErrors.stock = "Stock must be a non-negative number";
    } else if (parseInt(formData.stock) > 999999) {
      newErrors.stock = "Stock quantity is too high";
    }

    if (mode === "add" && !formData.image && !imagePreview) {
      newErrors.image = "Product image is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        image: "Please select a valid image (JPG, PNG, WebP, or GIF)",
      }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        image: "Image size must be less than 5MB",
      }));
      return;
    }

    try {
      setIsUploadingImage(true);

      const data = new FormData();
      data.append("file", file);
      data.append(
        "upload_preset",
        import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET,
      );
      console.log("This is where we are like getting the things ");

      console.log(import.meta.env.VITE_CLOUDINARY_CLOUD_NAME);
      console.log(import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: "POST",
          body: data,
        },
      );

      const result = await response.json();

      if (result.secure_url) {
        setCloudinaryUrl(result.secure_url);
        setImagePreview(result.secure_url);
        setFormData((prev) => ({
          ...prev,
          image: result.secure_url,
        }));
      } else {
        throw new Error("Upload failed");
      }
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        image: "Image upload failed. Try again.",
      }));
    } finally {
      setIsUploadingImage(false);
    }
  };
  const handleRemoveImage = () => {
    setFormData((prev) => ({ ...prev, image: null }));
    setImagePreview(null);

    const fileInput = document.getElementById("product-image-input");
    if (fileInput) {
      fileInput.value = "";
    }
  };

  const handleGenerateAIPrompt = async () => {
    if (
      !formData.name.trim() ||
      !formData.category ||
      !formData.price ||
      !formData.stock ||
      !formData.features.trim()
    ) {
      setAiError(
        "Please fill all required fields including features before generating description.",
      );
      return;
    }

    setIsGeneratingAI(true);
    setAiError("");

    try {
      const response = await generateProductDescription({
        name: formData.name,
        category: formData.category,
        price: parseFloat(formData.price),
        discount_percent: parseFloat(formData.discount_percent) || 0,
        stock: parseInt(formData.stock),
        is_featured: formData.is_featured,
        features: formData.features.trim(), 
      });

      if (response.success) {
        setAiPrompt(response.description);
      } else {
        setAiError(response.message || "Failed to generate description.");
      }
    } catch (error) {
      setAiError(error.message || "Failed to generate AI description.");
    } finally {
      setIsGeneratingAI(false);
    }
  };

  // Copy AI prompt to clipboard
  const handleCopyAIPrompt = async () => {
    try {
      await navigator.clipboard.writeText(aiPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  // Clear AI prompt
  const handleClearAIPrompt = () => {
    setAiPrompt("");
    setAiError("");
  };

  // Handle form submit
  const handleSubmit = (e) => {
    e.preventDefault();

    const allTouched = {};
    Object.keys(formData).forEach((key) => {
      allTouched[key] = true;
    });
    setTouched(allTouched);

    if (!validateForm()) {
      return;
    }

    const submitData = new FormData();
    submitData.append("name", formData.name.trim());
    submitData.append("category", formData.category);
    submitData.append("price", formData.price);
    submitData.append("discount_percent", formData.discount_percent);
    submitData.append("stock", formData.stock);
    submitData.append("is_available", formData.is_available);
    submitData.append("is_featured", formData.is_featured);
    submitData.append("features", formData.features.trim());
    submitData.append("description", aiPrompt);

    if (formData.image) {
      submitData.append("image", formData.image);
    }

    onSubmit(submitData);
  };

  // Handle overlay click
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && !isLoading && !isGeneratingAI) {
      handleClose();
    }
  };

  return (
    <div className="pfm_overlay" onClick={handleOverlayClick}>
      <div className="pfm_container">
        {/* Modal Header */}
        <div className="pfm_header">
          <h2 className="pfm_title">
            {mode === "add" ? "Add New Product" : "Edit Product"}
          </h2>
          <button
            className="pfm_close_btn"
            onClick={handleClose}
            type="button"
            disabled={isLoading || isGeneratingAI}
            aria-label="Close modal"
          >
            <MdClose />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="pfm_form">
          <div className="pfm_body">
            <div className="pfm_columns">
              {/* Left Column */}
              <div className="pfm_column">
                {/* Product Name */}
                <div className="pfm_field">
                  <label htmlFor="name" className="pfm_label">
                    Product Name <span className="pfm_required">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Enter product name"
                    className={`pfm_input ${errors.name && touched.name ? "pfm_input_error" : ""}`}
                    disabled={isLoading}
                  />
                  {errors.name && touched.name && (
                    <span className="pfm_error">{errors.name}</span>
                  )}
                </div>

                {/* Category */}
                <div className="pfm_field">
                  <label htmlFor="category" className="pfm_label">
                    Category <span className="pfm_required">*</span>
                  </label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`pfm_select ${errors.category && touched.category ? "pfm_input_error" : ""}`}
                    disabled={isLoading}
                  >
                    <option value="">Select a category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  {errors.category && touched.category && (
                    <span className="pfm_error">{errors.category}</span>
                  )}
                </div>

                {/* Product Features */}
                <div className="pfm_field">
                  <label htmlFor="features" className="pfm_label">
                    Product Features <span className="pfm_required">*</span>
                  </label>
                  <textarea
                    id="features"
                    name="features"
                    value={formData.features}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Enter product features (one per line)&#10;• High-quality material&#10;• Durable construction&#10;• Easy to use"
                    rows="5"
                    className="pfm_textarea"
                    disabled={isLoading}
                  />
                  <span className="pfm_hint">
                    Add key features to generate AI description
                  </span>
                </div>

                {/* Price and Discount Row */}
                <div className="pfm_row">
                  <div className="pfm_field">
                    <label htmlFor="price" className="pfm_label">
                      Price ($) <span className="pfm_required">*</span>
                    </label>
                    <input
                      type="number"
                      id="price"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="0.00"
                      step="0.01"
                      min="0"
                      className={`pfm_input ${errors.price && touched.price ? "pfm_input_error" : ""}`}
                      disabled={isLoading}
                    />
                    {errors.price && touched.price && (
                      <span className="pfm_error">{errors.price}</span>
                    )}
                  </div>

                  <div className="pfm_field">
                    <label htmlFor="discount_percent" className="pfm_label">
                      Discount (%)
                    </label>
                    <input
                      type="number"
                      id="discount_percent"
                      name="discount_percent"
                      value={formData.discount_percent}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="0"
                      step="0.01"
                      min="0"
                      max="100"
                      className={`pfm_input ${errors.discount_percent && touched.discount_percent ? "pfm_input_error" : ""}`}
                      disabled={isLoading}
                    />
                    {errors.discount_percent && touched.discount_percent && (
                      <span className="pfm_error">
                        {errors.discount_percent}
                      </span>
                    )}
                  </div>
                </div>

                {/* Discounted Price Preview */}
                {formData.price &&
                  parseFloat(formData.discount_percent) > 0 && (
                    <div className="pfm_price_preview">
                      <span className="pfm_original_price">
                        Original: ${parseFloat(formData.price).toFixed(2)}
                      </span>
                      <span className="pfm_discounted_price">
                        After Discount: ${calculateDiscountedPrice()}
                      </span>
                    </div>
                  )}
              </div>

              {/* Right Column */}
              <div className="pfm_column">
                {/* Stock */}
                <div className="pfm_field">
                  <label htmlFor="stock" className="pfm_label">
                    Stock Quantity <span className="pfm_required">*</span>
                  </label>
                  <input
                    type="number"
                    id="stock"
                    name="stock"
                    value={formData.stock}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Enter stock quantity"
                    min="0"
                    className={`pfm_input ${errors.stock && touched.stock ? "pfm_input_error" : ""}`}
                    disabled={isLoading}
                  />
                  {errors.stock && touched.stock && (
                    <span className="pfm_error">{errors.stock}</span>
                  )}
                </div>

                {/* Checkboxes */}
                <div className="pfm_field pfm_checkbox_field">
                  <label className="pfm_checkbox_label">
                    <input
                      type="checkbox"
                      name="is_available"
                      checked={formData.is_available}
                      onChange={handleChange}
                      disabled={isLoading}
                      className="pfm_checkbox_input"
                    />
                    <span className="pfm_checkbox_custom"></span>
                    <span className="pfm_checkbox_text">
                      Product is available for sale
                    </span>
                  </label>
                </div>

                <div className="pfm_field pfm_checkbox_field">
                  <label className="pfm_checkbox_label">
                    <input
                      type="checkbox"
                      name="is_featured"
                      checked={formData.is_featured}
                      onChange={handleChange}
                      disabled={isLoading}
                      className="pfm_checkbox_input"
                    />
                    <span className="pfm_checkbox_custom"></span>
                    <span className="pfm_checkbox_text">
                      Featured product (show on homepage)
                    </span>
                  </label>
                </div>

                {/* Image Upload */}
                <div className="pfm_field">
                  <label className="pfm_label">
                    Product Image{" "}
                    {mode === "add" && <span className="pfm_required">*</span>}
                  </label>

                  <div className="pfm_image_upload">
                    {imagePreview ? (
                      <div className="pfm_image_preview_wrapper">
                        <img
                          src={imagePreview}
                          alt="Product preview"
                          className="pfm_image_preview"
                        />
                        <div className="pfm_image_overlay">
                          <button
                            type="button"
                            className="pfm_remove_image_btn"
                            onClick={handleRemoveImage}
                            disabled={isLoading}
                          >
                            <MdDelete />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <label
                        htmlFor="product-image-input"
                        className="pfm_upload_label"
                      >
                        <div className="pfm_upload_placeholder">
                          <MdCloudUpload className="pfm_upload_icon" />
                          <span className="pfm_upload_text">
                            Click to upload image
                          </span>
                          <span className="pfm_upload_hint">
                            JPG, PNG, WebP or GIF (Max 5MB)
                          </span>
                        </div>
                      </label>
                    )}

                    <input
                      type="file"
                      id="product-image-input"
                      name="image"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleImageChange}
                      className="pfm_file_input"
                      disabled={isLoading}
                    />
                  </div>

                  {errors.image && (
                    <span className="pfm_error">{errors.image}</span>
                  )}
                </div>

                {/* Cloudinary URL Field */}
                {cloudinaryUrl && (
                  <div className="pfm_field">
                    <label className="pfm_label">Cloudinary Image URL</label>
                    <input
                      type="text"
                      value={cloudinaryUrl}
                      readOnly
                      className="pfm_input pfm_input_readonly"
                    />
                  </div>
                )}

                {/* Change Image Button (Edit Mode) */}
                {mode === "edit" && imagePreview && (
                  <div className="pfm_field">
                    <label
                      htmlFor="product-image-input"
                      className="pfm_change_image_btn"
                    >
                      <MdImage />
                      <span>Change Image</span>
                    </label>
                  </div>
                )}
              </div>
            </div>

            {/* AI Generated Description Section */}
            <div className="pfm_ai_section">
              <div className="pfm_ai_header">
                <div className="pfm_ai_title_wrapper">
                  <MdAutoAwesome className="pfm_ai_icon" />
                  <h3 className="pfm_ai_title">AI Generated Description</h3>
                </div>
                <button
                  type="button"
                  className="pfm_ai_generate_btn"
                  onClick={handleGenerateAIPrompt}
                  disabled={isLoading || isGeneratingAI}
                >
                  {isGeneratingAI ? (
                    <>
                      <span className="pfm_ai_spinner"></span>
                      <span>Generating...</span>
                    </>
                  ) : (
                    <>
                      <MdAutoAwesome />
                      <span>Generate Description</span>
                    </>
                  )}
                </button>
              </div>

              {aiError && <div className="pfm_ai_error">{aiError}</div>}

              {aiPrompt && (
                <div className="pfm_ai_result">
                  <div className="pfm_ai_result_header">
                    <span className="pfm_ai_result_label">
                      Generated Description
                    </span>
                    <div className="pfm_ai_result_actions">
                      <button
                        type="button"
                        className="pfm_ai_action_btn"
                        onClick={handleCopyAIPrompt}
                        title="Copy to clipboard"
                      >
                        {copied ? <MdCheck /> : <MdContentCopy />}
                        <span>{copied ? "Copied!" : "Copy"}</span>
                      </button>
                      <button
                        type="button"
                        className="pfm_ai_action_btn pfm_ai_clear_btn"
                        onClick={handleClearAIPrompt}
                        title="Clear description"
                      >
                        <MdClose />
                        <span>Clear</span>
                      </button>
                    </div>
                  </div>
                  <div className="pfm_ai_result_content">
                    <pre className="pfm_ai_prompt_text">{aiPrompt}</pre>
                  </div>
                </div>
              )}

              {!aiPrompt && !aiError && (
                <div className="pfm_ai_placeholder">
                  <MdAutoAwesome className="pfm_ai_placeholder_icon" />
                  <p className="pfm_ai_placeholder_text">
                    Enter product name and features, then click "Generate
                    Description" to create an AI-powered product description.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Modal Footer */}
          <div className="pfm_footer">
            <button
              type="button"
              className="pfm_cancel_btn"
              onClick={handleClose}
              disabled={isLoading || isGeneratingAI}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="pfm_submit_btn"
              disabled={isLoading || isGeneratingAI}
            >
              {isLoading ? (
                <>
                  <span className="pfm_spinner"></span>
                  <span>{mode === "add" ? "Adding..." : "Saving..."}</span>
                </>
              ) : (
                <span>{mode === "add" ? "Add Product" : "Save Changes"}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductFormModal;
