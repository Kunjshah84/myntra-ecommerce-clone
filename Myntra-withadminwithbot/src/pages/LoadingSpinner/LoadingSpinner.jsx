import "./LoadingSpinner.css";
const LoadingSpinner = ({ text = "Loading..." }) => {
  return (
    <div className="loader-wrapper">
      <div className="spinner"></div>
      <p className="loader-text">{text}</p>
    </div>
  );
};
export default LoadingSpinner;
