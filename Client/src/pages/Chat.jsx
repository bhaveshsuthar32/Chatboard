
// import { useEffect, useRef, useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import {
//   MessageCircle,
//   Search,
//   Send,
//   LogOut,
//   Home,
//   MoreVertical,
//   Paperclip,
//   Smile,
//   ArrowLeft,
//   MessagesSquare,
//   Loader2,
// } from "lucide-react";

// import api from "../services/api";
// import { connectSocket } from "../services/socket";

// function Chat() {
//   const navigate = useNavigate();

//   const [user, setUser] = useState(() => {
//     try {
//       return JSON.parse(localStorage.getItem("user") || "null");
//     } catch {
//       return null;
//     }
//   });

//   const [conversations, setConversations] = useState([]);
//   const [selectedChat, setSelectedChat] = useState(null);
//   const [messages, setMessages] = useState([]);
//   const [message, setMessage] = useState("");
//   const [search, setSearch] = useState("");

//   const [loadingChats, setLoadingChats] = useState(true);
//   const [loadingMessages, setLoadingMessages] = useState(false);
//   const [sending, setSending] = useState(false);
//   const [error, setError] = useState("");

//   const socketRef = useRef(null);
//   const messagesEndRef = useRef(null);
//   const selectedChatRef = useRef(null);

//   // Keep selected conversation available to socket listeners
//   useEffect(() => {
//     selectedChatRef.current = selectedChat;
//   }, [selectedChat]);

//   // Authentication check
//   useEffect(() => {
//     const token = localStorage.getItem("accessToken");

//     if (!token) {
//       navigate("/login", { replace: true });
//     }
//   }, [navigate]);

//   // Load conversations
//   const fetchConversations = async () => {
//     try {
//       setLoadingChats(true);
//       setError("");

//       const response = await api.get("/api/conversations");

//       const data = response.data?.data ?? response.data;

//       const chats = Array.isArray(data)
//         ? data
//         : data?.conversations || [];

//       setConversations(chats);

//     } catch (err) {
//       console.error("FETCH CONVERSATIONS:", err);

//       setError(
//         err.response?.data?.message ||
//         "Unable to load conversations."
//       );
//     } finally {
//       setLoadingChats(false);
//     }
//   };

//   // Load conversations and connect socket
//   useEffect(() => {
//     const token = localStorage.getItem("accessToken");

//     if (!token) return;

//     fetchConversations();

//     const socket = connectSocket(token);
//     socketRef.current = socket;

//     socket.on("connect", () => {
//       console.log("Socket connected:", socket.id);
//     });

//     socket.on("connect_error", (err) => {
//       console.error("Socket connection error:", err.message);
//     });

//     // Receive real-time messages
//     socket.on("receive_message", (newMessage) => {
//       const currentChat = selectedChatRef.current;

//       if (
//         currentChat &&
//         String(newMessage.conversation_id ?? newMessage.conversationId) ===
//           String(currentChat.id)
//       ) {
//         setMessages((prev) => {
//           const exists = prev.some(
//             (item) => String(item.id) === String(newMessage.id)
//           );

//           return exists ? prev : [...prev, newMessage];
//         });
//       }

//       // Update conversation list
//       fetchConversations();
//     });

//     return () => {
//       socket.off("receive_message");
//       socket.disconnect();
//       socketRef.current = null;
//     };
//   }, []);

//   // Select conversation and fetch messages
//   const openChat = async (chat) => {
//     setSelectedChat(chat);
//     selectedChatRef.current = chat;
//     setMessages([]);
//     setLoadingMessages(true);
//     setError("");

//     try {
//       const response = await api.get(
//         `/api/messages/${chat.id}`
//       );

//       const data = response.data?.data ?? response.data;

//       const chatMessages = Array.isArray(data)
//         ? data
//         : data?.messages || [];

//       setMessages(chatMessages);

//       // Join selected conversation room
//       if (socketRef.current?.connected) {
//         socketRef.current.emit("join-conversation", {
//           conversationId: chat.id,
//         });
//       }

//     } catch (err) {
//       console.error("FETCH MESSAGES:", err);

//       setError(
//         err.response?.data?.message ||
//         "Unable to load messages."
//       );
//     } finally {
//       setLoadingMessages(false);
//     }
//   };

//   // Send message
//   const sendMessage = async (e) => {
//     e.preventDefault();

//     if (!message.trim() || !selectedChat || sending) return;

//     const text = message.trim();

//     if (!socketRef.current?.connected) {
//       setError("Chat server is not connected. Please try again.");
//       return;
//     }

//     setSending(true);
//     setError("");

//     try {
//       socketRef.current.emit("send-message", {
//         conversationId: selectedChat.id,
//         content: text,
//       });

//       setMessage("");

//     } catch (err) {
//       console.error("SEND MESSAGE:", err);
//       setError("Unable to send message.");
//     } finally {
//       setSending(false);
//     }
//   };

//   // Auto scroll
//   useEffect(() => {
//     messagesEndRef.current?.scrollIntoView({
//       behavior: "smooth",
//     });
//   }, [messages]);

//   // Logout
//   const handleLogout = () => {
//     localStorage.removeItem("accessToken");
//     localStorage.removeItem("refreshToken");
//     localStorage.removeItem("user");

//     navigate("/login", { replace: true });
//   };

//   // Helpers
//   const getChatName = (chat) => {
//     return (
//       chat.other_user?.name ||
//       chat.otherUser?.name ||
//       chat.name ||
//       chat.username ||
//       "Chat User"
//     );
//   };

//   const getInitial = (name) => {
//     return name?.charAt(0)?.toUpperCase() || "U";
//   };

//   const getMessageText = (item) => {
//     return item.content || item.message || "";
//   };

//   const getSenderId = (item) => {
//     return item.sender_id ?? item.senderId ?? item.user_id;
//   };

//   const filteredConversations = conversations.filter((chat) =>
//     getChatName(chat).toLowerCase().includes(search.toLowerCase())
//   );

//   const isOwnMessage = (item) => {
//     return String(getSenderId(item)) === String(user?.id);
//   };

//   return (
//     <div className="h-screen bg-slate-100 flex flex-col overflow-hidden">

//       {/* Header */}
//       <header className="h-[70px] bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-7 shrink-0">

//         <Link to="/" className="flex items-center gap-2">
//           <div className="bg-blue-600 text-white p-2 rounded-xl">
//             <MessageCircle size={23} />
//           </div>

//           <span className="text-xl font-bold text-slate-800">
//             Chat<span className="text-blue-600">board</span>
//           </span>
//         </Link>

//         <div className="flex items-center gap-3 sm:gap-5">

//           <Link
//             to="/"
//             className="flex items-center gap-2 text-slate-600 hover:text-blue-600 font-medium text-sm"
//           >
//             <Home size={19} />
//             <span className="hidden sm:block">Home</span>
//           </Link>

//           <div className="h-8 w-px bg-slate-200" />

//           <div className="flex items-center gap-2">
//             <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
//               {getInitial(user?.name)}
//             </div>

//             <div className="hidden sm:block">
//               <p className="text-sm font-semibold text-slate-800">
//                 {user?.name || "User"}
//               </p>
//               <p className="text-xs text-green-600">Online</p>
//             </div>
//           </div>

//           <button
//             onClick={handleLogout}
//             className="flex items-center gap-2 text-red-500 hover:bg-red-50 p-2 rounded-lg transition"
//             title="Logout"
//           >
//             <LogOut size={19} />
//             <span className="hidden sm:block text-sm font-medium">
//               Logout
//             </span>
//           </button>

//         </div>
//       </header>

//       {/* Main Chat Area */}
//       <main className="flex-1 min-h-0 p-2 sm:p-4">

//         <div className="h-full max-w-7xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex">

//           {/* Sidebar */}
//           <aside
//             className={`w-full md:w-[340px] lg:w-[370px] border-r border-slate-200 flex flex-col shrink-0 ${
//               selectedChat ? "hidden md:flex" : "flex"
//             }`}
//           >

//             <div className="p-5 border-b border-slate-100">

//               <div className="flex justify-between items-center mb-5">
//                 <div>
//                   <h1 className="text-xl font-bold text-slate-800">
//                     Messages
//                   </h1>

//                   <p className="text-sm text-slate-400 mt-1">
//                     Your conversations
//                   </p>
//                 </div>

//                 <div className="bg-blue-50 text-blue-600 p-3 rounded-xl">
//                   <MessagesSquare size={22} />
//                 </div>
//               </div>

//               {/* Search */}
//               <div className="relative">
//                 <Search
//                   size={19}
//                   className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
//                 />

//                 <input
//                   type="text"
//                   value={search}
//                   onChange={(e) => setSearch(e.target.value)}
//                   placeholder="Search conversations..."
//                   className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//                 />
//               </div>

//             </div>

//             {/* Conversation List */}
//             <div className="flex-1 overflow-y-auto">

//               {loadingChats ? (
//                 <div className="flex justify-center py-10">
//                   <Loader2 className="animate-spin text-blue-600" />
//                 </div>
//               ) : error && conversations.length === 0 ? (
//                 <div className="p-5 text-center">
//                   <p className="text-sm text-red-500">{error}</p>
//                   <button
//                     onClick={fetchConversations}
//                     className="text-blue-600 text-sm mt-3 font-semibold"
//                   >
//                     Try again
//                   </button>
//                 </div>
//               ) : filteredConversations.length === 0 ? (
//                 <div className="text-center px-5 py-14">
//                   <div className="bg-blue-50 text-blue-600 w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4">
//                     <MessagesSquare size={27} />
//                   </div>

//                   <h3 className="font-semibold text-slate-700">
//                     No conversations yet
//                   </h3>

//                   <p className="text-sm text-slate-400 mt-2">
//                     Your conversations will appear here.
//                   </p>
//                 </div>
//               ) : (
//                 filteredConversations.map((chat) => {
//                   const name = getChatName(chat);

//                   return (
//                     <button
//                       key={chat.id}
//                       onClick={() => openChat(chat)}
//                       className={`w-full flex items-center gap-3 p-4 text-left border-b border-slate-50 hover:bg-blue-50 transition ${
//                         selectedChat?.id === chat.id
//                           ? "bg-blue-50 border-l-4 border-l-blue-600"
//                           : ""
//                       }`}
//                     >

//                       <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 text-blue-700 flex items-center justify-center font-bold text-lg shrink-0">
//                         {getInitial(name)}
//                       </div>

//                       <div className="flex-1 min-w-0">
//                         <div className="flex justify-between items-center gap-2">
//                           <h3 className="font-semibold text-slate-800 truncate">
//                             {name}
//                           </h3>
//                         </div>

//                         <p className="text-sm text-slate-400 truncate mt-1">
//                           {chat.last_message?.content ||
//                             chat.lastMessage?.content ||
//                             chat.last_message ||
//                             "Start a conversation"}
//                         </p>
//                       </div>

//                     </button>
//                   );
//                 })
//               )}

//             </div>

//           </aside>

//           {/* Chat Window */}
//           <section
//             className={`flex-1 min-w-0 flex-col ${
//               selectedChat ? "flex" : "hidden md:flex"
//             }`}
//           >

//             {selectedChat ? (
//               <>

//                 {/* Chat Header */}
//                 <div className="h-[75px] border-b border-slate-100 px-4 sm:px-6 flex items-center justify-between shrink-0">

//                   <div className="flex items-center gap-3">

//                     <button
//                       onClick={() => setSelectedChat(null)}
//                       className="md:hidden text-slate-500"
//                     >
//                       <ArrowLeft size={22} />
//                     </button>

//                     <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
//                       {getInitial(getChatName(selectedChat))}
//                     </div>

//                     <div>
//                       <h2 className="font-bold text-slate-800">
//                         {getChatName(selectedChat)}
//                       </h2>

//                       <p className="text-xs text-green-600">
//                         Conversation
//                       </p>
//                     </div>

//                   </div>

//                   <button className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg">
//                     <MoreVertical size={21} />
//                   </button>

//                 </div>

//                 {/* Messages */}
//                 <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50/70">

//                   {loadingMessages ? (
//                     <div className="h-full flex items-center justify-center">
//                       <Loader2 className="animate-spin text-blue-600" />
//                     </div>
//                   ) : messages.length === 0 ? (
//                     <div className="h-full flex flex-col items-center justify-center text-center">
//                       <div className="bg-blue-100 text-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-4">
//                         <MessageCircle size={30} />
//                       </div>

//                       <h3 className="font-bold text-slate-700">
//                         Start a conversation
//                       </h3>

//                       <p className="text-sm text-slate-400 mt-2">
//                         Send your first message to{" "}
//                         {getChatName(selectedChat)}.
//                       </p>
//                     </div>
//                   ) : (
//                     <div className="space-y-5">

//                       {messages.map((item, index) => {
//                         const own = isOwnMessage(item);

//                         return (
//                           <div
//                             key={item.id || index}
//                             className={`flex ${own ? "justify-end" : "justify-start"}`}
//                           >

//                             <div
//                               className={`max-w-[80%] sm:max-w-[65%] px-4 py-3 rounded-2xl shadow-sm ${
//                                 own
//                                   ? "bg-blue-600 text-white rounded-br-sm"
//                                   : "bg-white text-slate-700 rounded-bl-sm border border-slate-100"
//                               }`}
//                             >
//                               <p className="text-sm leading-6 break-words">
//                                 {getMessageText(item)}
//                               </p>

//                               <p
//                                 className={`text-[10px] mt-1 text-right ${
//                                   own ? "text-blue-100" : "text-slate-400"
//                                 }`}
//                               >
//                                 {item.created_at
//                                   ? new Date(item.created_at).toLocaleTimeString(
//                                       [],
//                                       { hour: "2-digit", minute: "2-digit" }
//                                     )
//                                   : ""}
//                               </p>

//                             </div>

//                           </div>
//                         );
//                       })}

//                       <div ref={messagesEndRef} />

//                     </div>
//                   )}

//                 </div>

//                 {/* Error */}
//                 {error && (
//                   <div className="px-4 py-2 text-sm text-red-600 bg-red-50">
//                     {error}
//                   </div>
//                 )}

//                 {/* Message Input */}
//                 <form
//                   onSubmit={sendMessage}
//                   className="p-3 sm:p-4 border-t border-slate-100 flex items-center gap-2 sm:gap-3"
//                 >

//                   <button
//                     type="button"
//                     className="hidden sm:block text-slate-400 hover:text-blue-600 p-2"
//                   >
//                     <Paperclip size={21} />
//                   </button>

//                   <input
//                     type="text"
//                     value={message}
//                     onChange={(e) => setMessage(e.target.value)}
//                     placeholder="Type your message..."
//                     className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//                   />

//                   <button
//                     type="button"
//                     className="hidden sm:block text-slate-400 hover:text-blue-600 p-2"
//                   >
//                     <Smile size={21} />
//                   </button>

//                   <button
//                     type="submit"
//                     disabled={!message.trim() || sending}
//                     className="bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 disabled:opacity-50 transition"
//                   >
//                     <Send size={20} />
//                   </button>

//                 </form>

//               </>
//             ) : (

//               /* Empty Chat State */
//               <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-slate-50/50">

//                 <div className="w-24 h-24 rounded-3xl bg-blue-100 text-blue-600 flex items-center justify-center mb-6">
//                   <MessagesSquare size={44} />
//                 </div>

//                 <h2 className="text-2xl font-bold text-slate-800">
//                   Welcome to Chatboard
//                 </h2>

//                 <p className="text-slate-400 mt-3 max-w-sm leading-6">
//                   Select a conversation from the sidebar
//                   to start messaging with your friends.
//                 </p>

//                 <div className="mt-7 flex items-center gap-2 text-sm text-blue-600 font-medium">
//                   <MessageCircle size={18} />
//                   Your conversations, all in one place.
//                 </div>

//               </div>

//             )}

//           </section>

//         </div>

//       </main>

//     </div>
//   );
// }

// export default Chat;













import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  MessageCircle,
  Search,
  Send,
  LogOut,
  Home,
  MoreVertical,
  Paperclip,
  Smile,
  ArrowLeft,
  MessagesSquare,
  Loader2,
  Users,
} from "lucide-react";

import api from "../services/api";
import { connectSocket } from "../services/socket";

function Chat() {
  const navigate = useNavigate();

  const [user] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });

  const [users, setUsers] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);

  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingChats, setLoadingChats] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [startingChat, setStartingChat] = useState(null);
  const [sending, setSending] = useState(false);

  const [error, setError] = useState("");

  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const selectedChatRef = useRef(null);

  // Authentication check
  useEffect(() => {
    if (!localStorage.getItem("accessToken")) {
      navigate("/login", { replace: true });
    }
  }, [navigate]);

  // Keep selected conversation updated
  useEffect(() => {
    selectedChatRef.current = selectedChat;
  }, [selectedChat]);

  // Fetch all users
  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);

      const response = await api.get("/api/users");

      const data = response.data?.data ?? response.data;

      const userList = Array.isArray(data)
        ? data
        : data?.users || [];

      setUsers(userList);
    } catch (err) {
      console.error("FETCH USERS ERROR:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load users."
      );
    } finally {
      setLoadingUsers(false);
    }
  };

  // Fetch existing conversations
  const fetchConversations = async () => {
    try {
      setLoadingChats(true);

      const response = await api.get("/api/conversations");

      const data = response.data?.data ?? response.data;

      const chats = Array.isArray(data)
        ? data
        : data?.conversations || [];

      setConversations(chats);

      return chats;
    } catch (err) {
      console.error("FETCH CONVERSATIONS ERROR:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load conversations."
      );

      return [];
    } finally {
      setLoadingChats(false);
    }
  };

  // Connect socket and load data
  useEffect(() => {
    const token = localStorage.getItem("accessToken");

    if (!token) return;

    fetchUsers();
    fetchConversations();

    const socket = connectSocket(token);
    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Socket connected:", socket.id);

      const currentChat = selectedChatRef.current;

      if (currentChat?.id) {
        socket.emit("join-conversation", {
          conversationId: currentChat.id,
        });
      }
    });

    socket.on("connect_error", (err) => {
      console.error("Socket connection error:", err.message);
    });

    // Receive messages
    socket.on("receive_message", (newMessage) => {
      const currentChat = selectedChatRef.current;

      const incomingConversationId =
        newMessage.conversation_id ??
        newMessage.conversationId;

      if (
        currentChat &&
        String(incomingConversationId) === String(currentChat.id)
      ) {
        setMessages((prev) => {
          const exists = prev.some(
            (item) => String(item.id) === String(newMessage.id)
          );

          return exists ? prev : [...prev, newMessage];
        });
      }

      fetchConversations();
    });

    return () => {
      socket.off("connect");
      socket.off("connect_error");
      socket.off("receive_message");

      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  // Helpers
  const getChatId = (chat) => {
    return chat?.id ?? chat?.conversation_id;
  };

  const getChatName = (chat) => {
    return (
      chat?.other_user?.name ||
      chat?.otherUser?.name ||
      chat?.name ||
      chat?.username ||
      "Chat User"
    );
  };

  const getInitial = (name) => {
    return name?.charAt(0)?.toUpperCase() || "U";
  };

  const getMessageText = (item) => {
    return item.message || item.content || "";
  };

  const getSenderId = (item) => {
    return (
      item.sender_id ??
      item.senderId ??
      item.user_id
    );
  };

  const isOwnMessage = (item) => {
    return String(getSenderId(item)) === String(user?.id);
  };

  // Open existing conversation
  const openChat = async (chat) => {
    const conversationId = getChatId(chat);

    console.log("OPEN CHAT:", chat);
    console.log("CONVERSATION ID:", conversationId);

    if (!/^[1-9]\d*$/.test(String(conversationId ?? ""))) {
      console.error("Invalid conversation object:", chat);
      setError("Invalid conversation ID.");
      return;
    }

    const normalizedChat = {
      ...chat,
      id: Number(conversationId),
    };

    setSelectedChat(normalizedChat);
    selectedChatRef.current = normalizedChat;

    setMessages([]);
    setLoadingMessages(true);
    setError("");

    try {
      // Join conversation room
      if (socketRef.current?.connected) {
        socketRef.current.emit("join-conversation", {
          conversationId: Number(conversationId),
        });
      }

      // Fetch messages
      const response = await api.get(
        `/api/messages/${conversationId}`
      );

      const data = response.data?.data ?? response.data;

      const chatMessages = Array.isArray(data)
        ? data
        : data?.messages || [];

      setMessages(chatMessages);
    } catch (err) {
      console.error("FETCH MESSAGES ERROR:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load messages."
      );
    } finally {
      setLoadingMessages(false);
    }
  };

  // Create or open conversation
  const startChat = async (selectedUser) => {
    try {
      setStartingChat(selectedUser.id);
      setError("");

      const response = await api.post("/api/conversations", {
        receiverId: Number(selectedUser.id),
      });

      console.log("CREATE CONVERSATION RESPONSE:", response.data);

      const conversationId =
        response.data?.data?.id ??
        response.data?.data?.conversation_id;

      console.log("CREATED CONVERSATION ID:", conversationId);

      if (
        !/^[1-9]\d*$/.test(String(conversationId ?? ""))
      ) {
        console.error("Invalid create conversation response:", response.data);
        throw new Error("Valid conversation ID not received.");
      }

      // Prepare chat object using selected user's details
      const chat = {
        id: Number(conversationId),
        other_user: selectedUser,
      };

      // Refresh sidebar conversations
      await fetchConversations();

      // Open conversation
      await openChat(chat);
    } catch (err) {
      console.error("START CHAT ERROR:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to start conversation."
      );
    } finally {
      setStartingChat(null);
    }
  };

  // Send message
  const sendMessage = (e) => {
    e.preventDefault();

    if (!message.trim() || !selectedChat || sending) return;

    const conversationId = getChatId(selectedChat);

    if (
      !/^[1-9]\d*$/.test(String(conversationId ?? ""))
    ) {
      setError("Invalid conversation ID.");
      return;
    }

    if (!socketRef.current?.connected) {
      setError("Chat server is not connected.");
      return;
    }

    setSending(true);
    setError("");

    const text = message.trim();

    console.log("SENDING MESSAGE:", {
      conversationId,
      content: text,
    });

    socketRef.current.emit("send-message", {
      conversationId: Number(conversationId),
      content: text,
    });

    setMessage("");
    setSending(false);
  };

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // Logout
  const handleLogout = () => {
    socketRef.current?.disconnect();

    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  // Filter users
  const filteredUsers = users.filter((item) => {
    const isCurrentUser =
      String(item.id) === String(user?.id);

    const searchText =
      `${item.name || ""} ${item.username || ""}`;

    return (
      !isCurrentUser &&
      searchText.toLowerCase().includes(search.toLowerCase())
    );
  });

  // Filter conversations
  const filteredConversations = conversations.filter((chat) =>
    getChatName(chat)
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="h-screen bg-slate-100 flex flex-col overflow-hidden">

      {/* Header */}
      <header className="h-[70px] bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-7 shrink-0">

        <Link to="/" className="flex items-center gap-2">
          <div className="bg-blue-600 text-white p-2 rounded-xl">
            <MessageCircle size={23} />
          </div>

          <span className="text-xl font-bold text-slate-800">
            Chat<span className="text-blue-600">board</span>
          </span>
        </Link>

        <div className="flex items-center gap-3 sm:gap-5">

          <Link
            to="/"
            className="flex items-center gap-2 text-slate-600 hover:text-blue-600 font-medium text-sm"
          >
            <Home size={19} />
            <span className="hidden sm:block">Home</span>
          </Link>

          <div className="h-8 w-px bg-slate-200" />

          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              {getInitial(user?.name)}
            </div>

            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {user?.name || "User"}
              </p>
              <p className="text-xs text-green-600">Online</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-red-500 hover:bg-red-50 p-2 rounded-lg transition"
          >
            <LogOut size={19} />
            <span className="hidden sm:block text-sm font-medium">
              Logout
            </span>
          </button>

        </div>
      </header>

      {/* Main */}
      <main className="flex-1 min-h-0 p-2 sm:p-4">

        <div className="h-full max-w-7xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex">

          {/* Sidebar */}
          <aside
            className={`w-full md:w-[340px] lg:w-[370px] border-r border-slate-200 flex flex-col shrink-0 ${
              selectedChat ? "hidden md:flex" : "flex"
            }`}
          >

            {/* Search Header */}
            <div className="p-5 border-b border-slate-100">

              <div className="flex justify-between items-center mb-5">
                <div>
                  <h1 className="text-xl font-bold text-slate-800">
                    Messages
                  </h1>

                  <p className="text-sm text-slate-400 mt-1">
                    Connect with people
                  </p>
                </div>

                <div className="bg-blue-50 text-blue-600 p-3 rounded-xl">
                  <MessagesSquare size={22} />
                </div>
              </div>

              <div className="relative">
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search users..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

            </div>

            {/* Sidebar List */}
            <div className="flex-1 overflow-y-auto">

              {/* All Users */}
              <div className="p-4 border-b border-slate-100">

                <div className="flex justify-between items-center mb-3">
                  <h2 className="text-sm font-bold text-slate-700 flex items-center gap-2">
                    <Users size={17} className="text-blue-600" />
                    All Users
                  </h2>

                  <span className="text-xs text-slate-400">
                    {filteredUsers.length}
                  </span>
                </div>

                {loadingUsers ? (
                  <div className="flex justify-center py-5">
                    <Loader2 className="animate-spin text-blue-600" />
                  </div>
                ) : filteredUsers.length === 0 ? (
                  <p className="text-center text-sm text-slate-400 py-5">
                    No users found.
                  </p>
                ) : (
                  <div className="space-y-1">

                    {filteredUsers.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-blue-50 transition"
                      >

                        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 text-blue-700 flex items-center justify-center font-bold shrink-0">
                          {getInitial(item.name)}
                        </div>

                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-semibold text-slate-800 truncate">
                            {item.name}
                          </h3>

                          <p className="text-xs text-slate-400 truncate">
                            @{item.username}
                          </p>
                        </div>

                        <button
                          onClick={() => startChat(item)}
                          disabled={startingChat === item.id}
                          className="bg-blue-600 text-white text-xs font-semibold px-3 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-1"
                        >
                          {startingChat === item.id ? (
                            <Loader2
                              size={14}
                              className="animate-spin"
                            />
                          ) : (
                            <MessageCircle size={14} />
                          )}

                          Message
                        </button>

                      </div>
                    ))}

                  </div>
                )}

              </div>

              {/* Existing Conversations */}
              <div className="p-4">

                <h2 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                  <MessagesSquare size={17} className="text-blue-600" />
                  Your Conversations
                </h2>

                {loadingChats ? (
                  <div className="flex justify-center py-5">
                    <Loader2 className="animate-spin text-blue-600" />
                  </div>
                ) : filteredConversations.length === 0 ? (
                  <p className="text-center text-sm text-slate-400 py-5">
                    No conversations yet.
                  </p>
                ) : (
                  <div className="space-y-1">

                    {filteredConversations.map((chat) => {
                      const name = getChatName(chat);
                      const conversationId = getChatId(chat);

                      return (
                        <button
                          key={conversationId}
                          onClick={() => openChat(chat)}
                          className={`w-full flex items-center gap-3 p-3 text-left rounded-xl hover:bg-blue-50 transition ${
                            String(getChatId(selectedChat)) ===
                            String(conversationId)
                              ? "bg-blue-50"
                              : ""
                          }`}
                        >

                          <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold shrink-0">
                            {getInitial(name)}
                          </div>

                          <div className="flex-1 min-w-0">
                            <h3 className="text-sm font-semibold text-slate-800 truncate">
                              {name}
                            </h3>

                            <p className="text-xs text-slate-400 truncate mt-1">
                              {chat.last_message || "Start a conversation"}
                            </p>
                          </div>

                        </button>
                      );
                    })}

                  </div>
                )}

              </div>

            </div>

          </aside>

          {/* Chat Window */}
          <section
            className={`flex-1 min-w-0 flex-col ${
              selectedChat ? "flex" : "hidden md:flex"
            }`}
          >

            {selectedChat ? (
              <>

                {/* Chat Header */}
                <div className="h-[75px] border-b border-slate-100 px-4 sm:px-6 flex items-center justify-between shrink-0">

                  <div className="flex items-center gap-3">

                    <button
                      onClick={() => {
                        setSelectedChat(null);
                        selectedChatRef.current = null;
                      }}
                      className="md:hidden text-slate-500"
                    >
                      <ArrowLeft size={22} />
                    </button>

                    <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                      {getInitial(getChatName(selectedChat))}
                    </div>

                    <div>
                      <h2 className="font-bold text-slate-800">
                        {getChatName(selectedChat)}
                      </h2>

                      <p className="text-xs text-green-600">
                        Conversation
                      </p>
                    </div>

                  </div>

                  <button className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg">
                    <MoreVertical size={21} />
                  </button>

                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50/70">

                  {loadingMessages ? (
                    <div className="h-full flex items-center justify-center">
                      <Loader2 className="animate-spin text-blue-600" />
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center">

                      <div className="bg-blue-100 text-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-4">
                        <MessageCircle size={30} />
                      </div>

                      <h3 className="font-bold text-slate-700">
                        Start a conversation
                      </h3>

                      <p className="text-sm text-slate-400 mt-2">
                        Send your first message to{" "}
                        {getChatName(selectedChat)}.
                      </p>

                    </div>
                  ) : (
                    <div className="space-y-5">

                      {messages.map((item, index) => {
                        const own = isOwnMessage(item);

                        return (
                          <div
                            key={item.id || index}
                            className={`flex ${
                              own ? "justify-end" : "justify-start"
                            }`}
                          >

                            <div
                              className={`max-w-[80%] sm:max-w-[65%] px-4 py-3 rounded-2xl shadow-sm ${
                                own
                                  ? "bg-blue-600 text-white rounded-br-sm"
                                  : "bg-white text-slate-700 rounded-bl-sm border border-slate-100"
                              }`}
                            >

                              <p className="text-sm leading-6 break-words">
                                {getMessageText(item)}
                              </p>

                              <p
                                className={`text-[10px] mt-1 text-right ${
                                  own
                                    ? "text-blue-100"
                                    : "text-slate-400"
                                }`}
                              >
                                {item.created_at
                                  ? new Date(
                                      item.created_at
                                    ).toLocaleTimeString([], {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })
                                  : ""}
                              </p>

                            </div>

                          </div>
                        );
                      })}

                      <div ref={messagesEndRef} />

                    </div>
                  )}

                </div>

                {/* Error */}
                {error && (
                  <div className="px-4 py-2 text-sm text-red-600 bg-red-50">
                    {error}
                  </div>
                )}

                {/* Message Input */}
                <form
                  onSubmit={sendMessage}
                  className="p-3 sm:p-4 border-t border-slate-100 flex items-center gap-2 sm:gap-3"
                >

                  <button
                    type="button"
                    className="hidden sm:block text-slate-400 hover:text-blue-600 p-2"
                  >
                    <Paperclip size={21} />
                  </button>

                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Type your message..."
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />

                  <button
                    type="button"
                    className="hidden sm:block text-slate-400 hover:text-blue-600 p-2"
                  >
                    <Smile size={21} />
                  </button>

                  <button
                    type="submit"
                    disabled={!message.trim() || sending}
                    className="bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 disabled:opacity-50 transition"
                  >
                    <Send size={20} />
                  </button>

                </form>

              </>
            ) : (

              /* Empty Chat */
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-slate-50/50">

                <div className="w-24 h-24 rounded-3xl bg-blue-100 text-blue-600 flex items-center justify-center mb-6">
                  <MessagesSquare size={44} />
                </div>

                <h2 className="text-2xl font-bold text-slate-800">
                  Welcome to Chatboard
                </h2>

                <p className="text-slate-400 mt-3 max-w-sm leading-6">
                  Select a user from the sidebar to start a conversation.
                </p>

                <div className="mt-7 flex items-center gap-2 text-sm text-blue-600 font-medium">
                  <MessageCircle size={18} />
                  Your conversations, all in one place.
                </div>

              </div>

            )}

          </section>

        </div>

      </main>

    </div>
  );
}

export default Chat;
