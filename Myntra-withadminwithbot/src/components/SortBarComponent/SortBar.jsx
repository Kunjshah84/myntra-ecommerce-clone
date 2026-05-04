import { useDispatch, useSelector } from "react-redux";
import "./SortBar.css";
import { queryActions } from "../../store/Slices/querySlice";
const SortBar = () => {
  const dispatch = useDispatch();
  const { sortBy, order } = useSelector((state) => state.query);
  const isDefaultSort = sortBy === "";
  return (
    <div className="sort-bar">
      <div className="sort-title">Sort Products</div>
      <div className="sort-controls">
        <div className="sort-group">
          <label>Sort By</label>
          <select
            value={sortBy}
            onChange={(e) =>
              dispatch(
                queryActions.setSorting({
                  sortBy: e.target.value,
                  order,
                })
              )
            }
          >
            <option value="">Default</option>
            <option value="title">Title</option>
            <option value="category">Category</option>
            <option value="price">Price</option>
            <option value="discountPercentage">Discount</option>
            <option value="rating">Rating</option>
            <option value="stock">Stock</option>
          </select>
        </div>
        <div className="sort-group">
          <label>Order</label>
          <select
            value={isDefaultSort ? "" : order}
            disabled={isDefaultSort}
            onChange={(e) =>
              dispatch(
                queryActions.setSorting({
                  sortBy,
                  order: e.target.value,
                })
              )
            }
          >
            <option value="">--</option>
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </div>
      </div>
    </div>
  );
};
export default SortBar;