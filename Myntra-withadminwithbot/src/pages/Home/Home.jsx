import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { iteamsActions } from "../../store/Slices/itemSlice";
import { fetchStatusActions } from "../../store/Slices/fetchStatus";
import { fetchProducts } from "../../services/productService";
import HomeItems from "../../components/ProductCard/HomeIteams";
import FilterSidebar from "./FilterSidebar/FilterSidebar";
import "./Home.css";
import LoadingSpinner from "../LoadingSpinner/LoadingSpinner";

const Home = () => {
  const dispatch = useDispatch();
  const items = useSelector((state) => state.items);
  const query = useSelector((state) => state.query);
  const { currentllyFeatching } = useSelector((state) => state.fetchStatus);


  useEffect(() => {
    const getProducts = async () => {
      dispatch(fetchStatusActions.markFeatchingStarted());

      try {
        const data = await fetchProducts(query);        
        dispatch(iteamsActions.setItems(data))  ;
      } catch (err) {
        console.error(err);
        dispatch(iteamsActions.clearItems());
      } finally {
        dispatch(fetchStatusActions.markFetchingFinished());
      }
    };

    getProducts();
  }, [query, dispatch]);

  return (
    <main className="home">
      <div className="home-layout">
        <div className="filter-sidebar">
          <FilterSidebar />
        </div>

        <div className="products-section">
          <div className="products-header">
            <h2>Products</h2>
            <span>{items.length} items found</span>
          </div>

          {currentllyFeatching ? (
            <LoadingSpinner />
          ) : (
            <div className="items-container">
              {items.map((item) => (
                <HomeItems key={item.slug} item={item} />
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default Home;