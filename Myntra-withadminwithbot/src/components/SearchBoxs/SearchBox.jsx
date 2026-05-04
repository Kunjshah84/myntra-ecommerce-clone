import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { queryActions } from "../../store/Slices/querySlice";
import "./SearchBox.css";

const SearchBox = () => {
  const [searchText, setSearchText] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSearch = () => {
    const trimmedValue = searchText.trim();
    if (!trimmedValue) return;

    dispatch(queryActions.resetFilters());
    dispatch(queryActions.setSearch(trimmedValue));
    navigate(`/products?search=${encodeURIComponent(trimmedValue)}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSearch();
    }
  };

  return (
    <div className="search-box">
      <input
        type="text"
        className="search-input"
        placeholder="Search for products, brands and more"
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        onKeyDown={handleKeyDown}
      />
      <button className="search-btn" onClick={handleSearch}>
        Search
      </button>
    </div>
  );
};

export default SearchBox;