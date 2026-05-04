import { StrictMode, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import "../index.css";
import "bootstrap/dist/css/bootstrap.min.css";
import myntraStore from "../store/index.js";
import { Provider } from "react-redux";
import LoadingSpinner from "../pages/LoadingSpinner/LoadingSpinner.jsx";
import ProductsManagement from "../pages/Admin/ProductsManagement.jsx";
import AdminLayout from "../pages/Admin/AdminLayout.jsx";
import DocumentUpload from "../pages/Admin/DocumentUpload.jsx";
const App = lazy(() => import("../pages/App.jsx"));
const Home = lazy(() => import("../pages/Home/Home.jsx"));
const Dashboard = lazy(() => import("../pages/Deshboard/Dashboard .jsx"))
const AuthComponent = lazy(() => import("../pages/AuthComponent.jsx"));
const LoginForm = lazy(() => import("../components/Login/LoginForm.jsx"));
const RegisterForm = lazy(() => import("../components/Register/Register.jsx"));
const ProductDetails = lazy(
  () => import("../components/ProductDetails/ProductDetails.jsx"),
);
const Bag = lazy(() => import("../pages/BagPage/Bag.jsx"));
const Orders = lazy(() => import("../pages/orders/orders.jsx"));
const AddressSection = lazy(() => import("../pages/checkout/AddressSection/AddressSection.jsx"));
const PaymentPage = lazy(() => import("../pages/checkout/PaymentSection/PaymentPage.jsx"));
const AdminPanel = lazy(() => import("../pages/Admin/ProductsManagement.jsx"))

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { path: "", element: <Dashboard /> },
      { path: "products", element: <Home /> },
      { path: "bag", element: <Bag /> },
      { path: "product/:slug", element: <ProductDetails /> },
      { path: "/checkout/addresses", element: <AddressSection /> },
      { path: "/checkout/payment", element: <PaymentPage /> },
      { path: "orders", element: <Orders /> },
      {
        path: "/admin",
        element: <AdminLayout />,
        children: [
          {
            index: true,
            element: <Navigate to="products" replace />
          },
          {
            path: "products",
            element: <ProductsManagement />
          },
          {
            path: "documents",
            element: <DocumentUpload />
          },
        ],
      },
    ],
  },
  {
    path: "/auth",
    element: <AuthComponent />,
    children: [
      { path: "login", element: <LoginForm /> },
      { path: "register", element: <RegisterForm /> },
    ],
  },
]);
const AppWithSuspense = () => (
  <Suspense fallback={<LoadingSpinner />}>
    <RouterProvider router={router} />
  </Suspense>
);
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={myntraStore}>
      <AppWithSuspense />
    </Provider>
  </StrictMode>,
);
