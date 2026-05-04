import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { queryActions } from "../../store/Slices/querySlice";
import noImage from "../../assets/download.jpg";

import "./Dashboard.css";

const CategoryCard = ({ category }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleClick = () => {
    dispatch(queryActions.resetFilters());
    dispatch(queryActions.setCategory(category.slug));

    navigate(`/products?category=${category.slug}`);
  };

  const handleImageError = (e) => {
    console.log("there is the error for getting the image");
    e.target.onerror = null;
    e.target.src = noImage;
  };

  return (
    <div className="category-card" onClick={handleClick}>
      <img
        src={category.image}
        alt={category.name}
        className="category-image"
        onError={handleImageError}
      />
      <div className="category-overlay">
        <h3>{category.name}</h3>
      </div>
    </div>
  );
};

export default CategoryCard;
