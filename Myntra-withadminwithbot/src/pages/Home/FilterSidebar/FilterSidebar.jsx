import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { queryActions } from "../../../store/Slices/querySlice";
import "./FilterSidebar.css";

const FilterSidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const query = useSelector((state) => state.query);

  const handlePriceChange = (e) => {
    const { name, value } = e.target;

    dispatch(
      queryActions.setPriceRange({
        min: name === "min" ? value : query.min_price,
        max: name === "max" ? value : query.max_price,
      })
    );
  };

  const handleApplyFilters = () => {
    const params = new URLSearchParams();

    if (query.category) params.append("category", query.category);
    if (query.search) params.append("search", query.search);
    if (query.min_price) params.append("min_price", query.min_price);
    if (query.max_price) params.append("max_price", query.max_price);
    if (query.is_available) params.append("is_available", query.is_available);
    if (query.is_featured) params.append("is_featured", query.is_featured);
    if (query.in_stock) params.append("in_stock", query.in_stock);
    if (query.has_discount) params.append("has_discount", query.has_discount);
    if (query.ordering) params.append("ordering", query.ordering);

    navigate(`/products?${params.toString()}`);
  };

  return (
    <aside className="filter-sidebar-wrapper">
      <div className="filter-header">
        <span className="filter-title">FILTERS</span>
        <button
          className="clear-all-btn"
          onClick={() => dispatch(queryActions.resetFilters())}
        >
          CLEAR ALL
        </button>
      </div>

      {/* PRICE */}
      <div className="filter-section">
        <h4 className="section-label">PRICE RANGE</h4>
        <div className="price-inputs">
          <input
            type="number"
            name="min"
            placeholder="Min"
            value={query.min_price}
            onChange={handlePriceChange}
          />
          <span className="price-to">to</span>
          <input
            type="number"
            name="max"
            placeholder="Max"
            value={query.max_price}
            onChange={handlePriceChange}
          />
        </div>
      </div>

      {/* AVAILABILITY */}
      <div className="filter-section">
        <h4 className="section-label">AVAILABILITY</h4>

        <label className="custom-checkbox">
          <input
            type="checkbox"
            checked={query.is_available === "true"}
            onChange={(e) =>
              dispatch(
                queryActions.setAvailability(
                  e.target.checked ? "true" : ""
                )
              )
            }
          />
          In Stock Only
        </label>
      </div>

      {/* OFFERS */}
      <div className="filter-section">
        <h4 className="section-label">OFFERS</h4>

        <label className="custom-checkbox">
          <input
            type="checkbox"
            checked={query.has_discount === "true"}
            onChange={(e) =>
              dispatch(
                queryActions.setHasDiscount(
                  e.target.checked ? "true" : ""
                )
              )
            }
          />
          Discounted Products
        </label>

        <label className="custom-checkbox">
          <input
            type="checkbox"
            checked={query.is_featured === "true"}
            onChange={(e) =>
              dispatch(
                queryActions.setFeatured(
                  e.target.checked ? "true" : ""
                )
              )
            }
          />
          Featured Products
        </label>
      </div>

      {/* SORTING */}
      <div className="filter-section">
        <h4 className="section-label">SORT BY</h4>
        <select
          className="filter-select"
          value={query.ordering}
          onChange={(e) =>
            dispatch(queryActions.setOrdering(e.target.value))
          }
        >
          <option value="">Recommended</option>
          <option value="price">Price: Low to High</option>
          <option value="-price">Price: High to Low</option>
          <option value="-created_at">Newest First</option>
          <option value="stock">Stock: Low to High</option>
        </select>
      </div>

      <div className="apply-section">
        <button className="apply-btn" onClick={handleApplyFilters}>
          Apply Filters
        </button>
      </div>
    </aside>
  );
};

export default FilterSidebar;