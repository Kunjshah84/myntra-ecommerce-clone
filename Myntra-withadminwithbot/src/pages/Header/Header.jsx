import { useState, useEffect, useRef } from "react";
import { IoIosPerson } from "react-icons/io";
import { FaHeart } from "react-icons/fa";
import { IoBagCheck } from "react-icons/io5";
import { FaBoxOpen } from "react-icons/fa";
import { MdAdminPanelSettings } from "react-icons/md"; 
import { IoChatbubbles, IoClose, IoSend } from "react-icons/io5";
import { useDispatch, useSelector } from "react-redux";
import { queryActions } from "../../store/Slices/querySlice";
import { userSLiceActions } from "../../store/Slices/userSlice";
import SearchBox from "../../components/SearchBoxs/SearchBox";
import "./Header.css";
import { logoutUserService } from "../../services/authService";
import { Link, useNavigate, useLocation } from "react-router-dom";  


const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const bag = useSelector((store) => store.bag);
  const userInfo = useSelector((state) => state.user?.userInfo);

  const [showProfileBox, setShowProfileBox] = useState(false);
  const [showChatDialog, setShowChatDialog] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const [messages, setMessages] = useState([]);

  const [isAdmin, setIsAdmin] = useState(false);

  const location = useLocation();

  const socketRef = useRef(null);

  const navCategories = [
    { name: "Electronics", slug: "electronics" },
    { name: "Fashion", slug: "fashion" },
    { name: "Home & Kitchen", slug: "home-kitchen" },
    { name: "Beauty", slug: "beauty" },
    { name: "Sports", slug: "sports" },
    { name: "Books", slug: "books" },
  ];

  useEffect(() => {
    const checkAdminRole = () => {
      try {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const userData = JSON.parse(storedUser);
          setIsAdmin(userData.role === "admin");
        } else {
          setIsAdmin(false);
        }
      } catch (error) {
        console.error("Error parsing user data:", error);
        setIsAdmin(false);
      }
    };

    checkAdminRole();

    window.addEventListener("storage", checkAdminRole);

    return () => {
      window.removeEventListener("storage", checkAdminRole);
    };
  }, [userInfo]); 

  const handleCategoryClick = (categorySlug) => {
    dispatch(queryActions.resetFilters());
    dispatch(queryActions.setCategory(categorySlug));
    navigate(`/products?category=${categorySlug}`);
  };

  const handleLogoClick = () => {
    dispatch(queryActions.resetFilters());
    navigate("/");
  };

  const toggleProfileBox = () => setShowProfileBox((prev) => !prev);
  const toggleChatDialog = () => setShowChatDialog((prev) => !prev);

  useEffect(() => {
    if (showChatDialog) {
      const socket = new WebSocket("ws://10.0.3.143:8000/ws/chat/common/");
      socketRef.current = socket;

      socket.onmessage = (event) => {
        const data = JSON.parse(event.data);

        const newMessage = {
          id: Date.now(),
          user: data.username,
          text: data.message,
          time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        };

        setMessages((prev) => [...prev, newMessage]);
      };

      return () => {
        if (socket.readyState === WebSocket.OPEN) socket.close();
        socketRef.current = null;
      };
    }
  }, [showChatDialog]);

  const handleSendMessage = () => {
    if (!chatMessage.trim()) return;
    if (!socketRef.current || socketRef.current.readyState !== WebSocket.OPEN) {
      console.warn("WebSocket not connected!");
      return;
    }

    const messageData = { message: chatMessage.trim() };
    socketRef.current.send(JSON.stringify(messageData));
    setChatMessage("");
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUserService();
      dispatch(userSLiceActions.logoutUser());
      localStorage.removeItem("accesstoken");
      localStorage.removeItem("user");  
      setIsAdmin(false); 
      setShowProfileBox(false);
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Failed to logout.");
    }
  };

  const handleLogin = () => navigate("/auth/login");

  const handleOrdersClick = () => {
    if (location.pathname !== "/orders") {
    navigate("/orders" , { replace: true });
  }
  };

  const handleAdminClick = () => {
    navigate("/admin");
  };

  return (
    <>
      <header className="header">
        <div className="logo_container">
          <div className="logo_with_rope">
            <Link to="/" onClick={handleLogoClick}>
              <img className="myntra_home" src="/images/myntra_logo.webp" alt="Myntra Home" />
            </Link>
          </div>
        </div>

        <nav className="nav_bar">
          {navCategories.map((category) => (
            <span key={category.slug} onClick={() => handleCategoryClick(category.slug)}>
              {category.name}
            </span>
          ))}
        </nav>

        <div className="search_bar">
          <SearchBox />
        </div>

        <div className="action_bar">
          {isAdmin && (
            <div 
              className="action_container admin_action" 
              onClick={handleAdminClick}
              title="Admin Panel"
            >
              <MdAdminPanelSettings />
              <span className="action_name">Admin</span>
            </div>
          )}

          <div className="action_container profile_section" onClick={toggleProfileBox}>
            <IoIosPerson />
            <span className="action_name">Profile</span>
            {showProfileBox && (
              <div className="profile_box" onClick={(e) => e.stopPropagation()}>
                {userInfo ? (
                  <>
                    <img
                      className="profile_image"
                      src={userInfo.profile_image || "/images/default_avatar.png"}
                      alt="Profile"
                    />
                    <div className="profile_details">
                      <p>
                        <strong>{userInfo.full_name}</strong>
                      </p>
                      <p className="email_text">{userInfo.email}</p>
                      <p className="phone_text">{userInfo.phone}</p>
                      {isAdmin && (
                        <span className="admin_badge">Admin</span>
                      )}
                    </div>
                    <button className="logout_btn" onClick={handleLogout}>
                      Logout
                    </button>
                  </>
                ) : (
                  <div className="login_prompt">
                    <p>Welcome!</p>
                    <p>Sign in to access your account.</p>
                    <button className="login_btn" onClick={handleLogin}>
                      Login
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="action_container" onClick={handleOrdersClick} style={{ cursor: "pointer" }}>
            <FaBoxOpen />
            <span className="action_name">Orders</span>
          </div>

          <div className="action_container" style={{ cursor: "pointer" }}>
            <FaHeart />
            <span className="action_name">Wishlist</span>
          </div>

          <Link to="/bag" className="action_container bag_action">
            <IoBagCheck />
            <span className="action_name">Bag</span>
            {bag.length > 0 && <span className="bag-item-count">{bag.length}</span>}
          </Link>
        </div>
      </header>

      {/* CHAT BOX */}
      {showChatDialog && (
        <div className="chat_dialog_overlay" onClick={toggleChatDialog}>
          <div className="chat_dialog" onClick={(e) => e.stopPropagation()}>
            <div className="chat_dialog_header">
              <div className="chat_header_info">
                <IoChatbubbles className="chat_header_icon" />
                <h3>Community Chat</h3>
              </div>
              <button className="chat_close_btn" onClick={toggleChatDialog}>
                <IoClose />
              </button>
            </div>

            <div className="chat_messages_container">
              {messages.length === 0 ? (
                <div className="no_messages">
                  <IoChatbubbles className="no_messages_icon" />
                  <p>No messages yet</p>
                  <span>Be the first to say hello!</span>
                </div>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className="chat_message other_message">
                    <div className="message_content">
                      <div className="message_bubble">
                        <p>{msg.text}</p>
                        <span className="message_time">{msg.time}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="chat_input_container">
              <input
                type="text"
                className="chat_input"
                placeholder="Type your message..."
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                onKeyPress={handleKeyPress}
              />
              <button className="chat_send_btn" onClick={handleSendMessage}>
                <IoSend />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;