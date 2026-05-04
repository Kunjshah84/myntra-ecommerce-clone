import { useEffect, useState } from "react";
import CategoryCard from "./CategoryCard";
import { getAllCategories } from "../../services/categoryService";
import "./Dashboard.css";
import { useSelector , useDispatch } from "react-redux";
import LoadingSpinner from "../LoadingSpinner/LoadingSpinner";
import { fetchStatusActions } from "../../store/Slices/fetchStatus";
const CategorySection = () => {
  const [categories, setCategories] = useState([]);
  const dispatch = useDispatch();

  const isLoading = useSelector((state) => state.fetchStatus.currentllyFeatching);


  useEffect(() => {
    const fetchCategories = async () => {
      dispatch(fetchStatusActions.markFeatchingStarted());
      try {
        const data = await getAllCategories();
        setCategories(data);
        dispatch(fetchStatusActions.markFetchDone());
      } catch (err) {
        console.error("Failed to fetch categories:", err);
      } finally {
        // setLoading(false);
        dispatch(fetchStatusActions.markFetchingFinished());

      }
    };

    fetchCategories();
  }, []);

  return (
    <section className="category-section">
      <div className="section-header">
        <h2>Shop by Category</h2>
        <p>Explore products across different collections</p>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : categories.length === 0 ? (
        <p className="empty-text">No categories available.</p>
      ) : (
        <div className="category-grid">
          {categories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      )}
    </section>
  );
};

export default CategorySection;