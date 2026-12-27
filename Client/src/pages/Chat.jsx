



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
//   Users,
// } from "lucide-react";

// import api from "../services/api";
// import { connectSocket, disconnectSocket } from "../services/socket";

// function Chat() {
//   const navigate = useNavigate();

//   // User
//   const [user] = useState(() => {
//     try {
//       return JSON.parse(localStorage.getItem("user") || "null");
//     } catch {
//       return null;
//     }
//   });

//   // States
//   const [users, setUsers] = useState([]);
//   const [conversations, setConversations] = useState([]);
//   const [selectedChat, setSelectedChat] = useState(null);
//   const [messages, setMessages] = useState([]);

//   const [message, setMessage] = useState("");
//   const [search, setSearch] = useState("");

//   const [onlineUsers, setOnlineUsers] = useState([]);
//   const [socketConnected, setSocketConnected] = useState(false);

//   const [loadingUsers, setLoadingUsers] = useState(true);
//   const [loadingChats, setLoadingChats] = useState(true);
//   const [loadingMessages, setLoadingMessages] = useState(false);
//   const [startingChat, setStartingChat] = useState(null);
//   const [sending, setSending] = useState(false);

//   const [error, setError] = useState("");

//   // Refs
//   const socketRef = useRef(null);
//   const messagesEndRef = useRef(null);
//   const selectedChatRef = useRef(null);
//   const messagesRequestRef = useRef(0);

//   // Helpers
//   const getChatId = (chat) => {
//     return chat?.id ?? chat?.conversation_id;
//   };

  

//   const getChatUserId = (chat) => {
//     return Number(
//       chat?.user_id ??
//       chat?.other_user?.id ??
//       chat?.otherUser?.id
//     );
//   };

//   const getChatName = (chat) => {
//     return (
//       chat?.other_user?.name ||
//       chat?.otherUser?.name ||
//       chat?.name ||
//       chat?.username ||
//       "Chat User"
//     );
//   };

//   const getInitial = (name) => {
//     return name?.charAt(0)?.toUpperCase() || "U";
//   };

//   const getMessageText = (item) => {
//     return item.message || item.content || "";
//   };

//   const getSenderId = (item) => {
//     return (
//       item.sender_id ??
//       item.senderId ??
//       item.user_id
//     );
//   };

//   const isOwnMessage = (item) => {
//     return String(getSenderId(item)) === String(user?.id);
//   };

//   const isUserOnline = (userId) => {
//     return onlineUsers.includes(Number(userId));
//   };

//   // Authentication check
//   useEffect(() => {
//     if (!localStorage.getItem("accessToken")) {
//       navigate("/login", { replace: true });
//     }
//   }, [navigate]);

//   // Keep selected conversation updated
//   useEffect(() => {
//     selectedChatRef.current = selectedChat;
//   }, [selectedChat]);

//   // Fetch users
//   const fetchUsers = async () => {
//     try {
//       setLoadingUsers(true);

//       const response = await api.get("/api/users");

//       const data = response.data?.data ?? response.data;

//       const userList = Array.isArray(data)
//         ? data
//         : data?.users || [];

//       setUsers(userList);

//     } catch (err) {
//       console.error("FETCH USERS ERROR:", err);

//       setError(
//         err.response?.data?.message ||
//         "Unable to load users."
//       );

//     } finally {
//       setLoadingUsers(false);
//     }
//   };

//   // Fetch conversations
//   const fetchConversations = async () => {
//     try {
//       setLoadingChats(true);

//       const response = await api.get("/api/conversations");

//       const data = response.data?.data ?? response.data;

//       const chats = Array.isArray(data)
//         ? data
//         : data?.conversations || [];

//       setConversations(chats);

//       return chats;

//     } catch (err) {
//       console.error("FETCH CONVERSATIONS ERROR:", err);

//       setError(
//         err.response?.data?.message ||
//         "Unable to load conversations."
//       );

//       return [];

//     } finally {
//       setLoadingChats(false);
//     }
//   };

//   // Socket connection and initial API calls
//   useEffect(() => {
//     const token = localStorage.getItem("accessToken");

//     if (!token) return;

//     fetchUsers();
//     fetchConversations();

//     const socket = connectSocket(token);

//     if (!socket) return;

//     socketRef.current = socket;

//     // Connected
//     const handleConnect = () => {
//       console.log("Socket connected:", socket.id);
//       setSocketConnected(true);
//     };

//     // Disconnected
//     const handleDisconnect = () => {
//       console.log("Socket disconnected");

//       setSocketConnected(false);

//       setOnlineUsers((prev) =>
//         prev.filter(
//           (id) => Number(id) !== Number(user?.id)
//         )
//       );
//     };

//     // Connection error
//     const handleConnectError = (err) => {
//       console.error("Socket connection error:", err.message);
//       setSocketConnected(false);
//     };

//     // Initial online users
//     const handleOnlineUsers = (userIds) => {
//       setOnlineUsers(
//         Array.isArray(userIds)
//           ? userIds.map(Number)
//           : []
//       );
//     };

//     // User status update
//     const handleUserStatus = ({ userId, status }) => {
//       const id = Number(userId);

//       setOnlineUsers((prev) => {
//         if (status === "online") {
//           return prev.includes(id)
//             ? prev
//             : [...prev, id];
//         }

//         return prev.filter((item) => item !== id);
//       });
//     };

//     // Receive message
//     const handleReceiveMessage = (newMessage) => {
//       const currentChat = selectedChatRef.current;

//       const conversationId =
//         newMessage.conversation_id ??
//         newMessage.conversationId;

//       // Update currently opened chat
//       if (
//         currentChat &&
//         String(conversationId) === String(currentChat.id)
//       ) {
//         setMessages((prev) => {
//           const exists = prev.some(
//             (item) =>
//               String(item.id) === String(newMessage.id)
//           );

//           return exists
//             ? prev
//             : [...prev, newMessage];
//         });
//       }

//       // Update sidebar without another API request
//       setConversations((prev) => {
//         const index = prev.findIndex(
//           (chat) =>
//             String(getChatId(chat)) ===
//             String(conversationId)
//         );

//         if (index === -1) {
//           // Conversation might be new on this client.
//           // Refresh once to get its member details.
//           fetchConversations();
//           return prev;
//         }

//         const updated = [...prev];

//         updated[index] = {
//           ...updated[index],
//           last_message: newMessage.message,
//           last_message_time: newMessage.created_at,
//         };

//         const [latestChat] = updated.splice(index, 1);

//         return [latestChat, ...updated];
//       });
//     };

//     // Register listeners
//     socket.on("connect", handleConnect);
//     socket.on("disconnect", handleDisconnect);
//     socket.on("connect_error", handleConnectError);
//     socket.on("online_users", handleOnlineUsers);
//     socket.on("user_status", handleUserStatus);
//     socket.on("receive_message", handleReceiveMessage);

//     // Handle already-connected socket
//     if (socket.connected) {
//       setSocketConnected(true);
//     }

//     return () => {
//       socket.off("connect", handleConnect);
//       socket.off("disconnect", handleDisconnect);
//       socket.off("connect_error", handleConnectError);
//       socket.off("online_users", handleOnlineUsers);
//       socket.off("user_status", handleUserStatus);
//       socket.off("receive_message", handleReceiveMessage);

//       socket.disconnect();

//       socketRef.current = null;
//     };
//   }, []);

//   // Open conversation
//   const openChat = async (chat) => {
//     const conversationId = getChatId(chat);

//     if (!/^[1-9]\d*$/.test(String(conversationId ?? ""))) {
//       console.error("Invalid conversation:", chat);
//       setError("Invalid conversation ID.");
//       return;
//     }

//     const normalizedChat = {
//       ...chat,
//       id: Number(conversationId),
//     };

//     setSelectedChat(normalizedChat);
//     selectedChatRef.current = normalizedChat;

//     setMessages([]);
//     setLoadingMessages(true);
//     setError("");

//     // Prevent older request from replacing newer chat messages
//     const requestId = ++messagesRequestRef.current;

//     try {
//       const response = await api.get(
//         `/api/messages/${conversationId}`
//       );

//       const data = response.data?.data ?? response.data;

//       const chatMessages = Array.isArray(data)
//         ? data
//         : data?.messages || [];

//       if (requestId !== messagesRequestRef.current) {
//         return;
//       }

//       setMessages((prev) => {
//         // Preserve messages received while API request was running
//         const merged = [...chatMessages];

//         prev.forEach((item) => {
//           const exists = merged.some(
//             (msg) => String(msg.id) === String(item.id)
//           );

//           if (!exists) {
//             merged.push(item);
//           }
//         });

//         return merged;
//       });

//     } catch (err) {
//       console.error("FETCH MESSAGES ERROR:", err);

//       setError(
//         err.response?.data?.message ||
//         "Unable to load messages."
//       );

//     } finally {
//       if (requestId === messagesRequestRef.current) {
//         setLoadingMessages(false);
//       }
//     }
//   };

//   // Create or open conversation
//   const startChat = async (selectedUser) => {
//     try {
//       setStartingChat(selectedUser.id);
//       setError("");

//       const response = await api.post(
//         "/api/conversations",
//         {
//           receiverId: Number(selectedUser.id),
//         }
//       );

//       const conversationId =
//         response.data?.data?.id ??
//         response.data?.data?.conversation_id;

//       if (
//         !/^[1-9]\d*$/.test(String(conversationId ?? ""))
//       ) {
//         throw new Error(
//           "Valid conversation ID not received."
//         );
//       }

//       const chat = {
//         id: Number(conversationId),
//         other_user: selectedUser,
//       };

//       await fetchConversations();
//       await openChat(chat);

//     } catch (err) {
//       console.error("START CHAT ERROR:", err);

//       setError(
//         err.response?.data?.message ||
//         err.message ||
//         "Unable to start conversation."
//       );

//     } finally {
//       setStartingChat(null);
//     }
//   };



//   // Send message
//   const sendMessage = (e) => {
//     e.preventDefault();

//     if (!message.trim() || !selectedChat || sending) {
//       return;
//     }

//     const conversationId = getChatId(selectedChat);

//     if (!socketRef.current?.connected) {
//       setError("Chat server is not connected.");
//       return;
//     }

//     setSending(true);
//     setError("");

//     const text = message.trim();

//     socketRef.current.emit(
//       "send_message",
//       {
//         conversationId: Number(conversationId),
//         message: text,
//       },
//       (response) => {
//         if (response?.success) {
//           setMessage("");
//         } else {
//           setError(
//             response?.message ||
//             "Message sending failed."
//           );
//         }

//         setSending(false);
//       }
//     );
//   };

//   // Auto scroll
//   useEffect(() => {
//     messagesEndRef.current?.scrollIntoView({
//       behavior: "smooth",
//     });
//   }, [messages]);

//   // Logout
//   const handleLogout = () => {
//     disconnectSocket();

//     localStorage.removeItem("accessToken");
//     localStorage.removeItem("refreshToken");
//     localStorage.removeItem("user");

//     navigate("/login", { replace: true });
//   };

//   // Filter users: only show after search
//   const filteredUsers = users.filter((item) => {
//     const isCurrentUser =
//       String(item.id) === String(user?.id);

//     const searchText =
//       `${item.name || ""} ${item.username || ""}`;

//     return (
//       search.trim().length > 0 &&
//       !isCurrentUser &&
//       searchText
//         .toLowerCase()
//         .includes(search.trim().toLowerCase())
//     );
//   });

//   // Filter conversations
//   const filteredConversations = conversations.filter((chat) =>
//     getChatName(chat)
//       .toLowerCase()
//       .includes(search.toLowerCase())
//   );

//   // Selected user online status
//   const selectedUserOnline =
//     selectedChat &&
//     isUserOnline(getChatUserId(selectedChat));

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

//               <p className={`text-xs ${
//                 socketConnected
//                   ? "text-green-600"
//                   : "text-slate-400"
//               }`}>
//                 {socketConnected ? "Online" : "Connecting..."}
//               </p>
//             </div>
//           </div>

//           <button
//             onClick={handleLogout}
//             className="flex items-center gap-2 text-red-500 hover:bg-red-50 p-2 rounded-lg transition"
//           >
//             <LogOut size={19} />
//             <span className="hidden sm:block text-sm font-medium">
//               Logout
//             </span>
//           </button>

//         </div>
//       </header>

//       {/* Main */}
//       <main className="flex-1 min-h-0 p-2 sm:p-4">

//         <div className="h-full max-w-7xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex">

//           {/* Sidebar */}
//           <aside
//             className={`w-full md:w-[340px] lg:w-[370px] border-r border-slate-200 flex flex-col shrink-0 ${
//               selectedChat ? "hidden md:flex" : "flex"
//             }`}
//           >

//             {/* Search Header */}
//             <div className="p-5 border-b border-slate-100">

//               <div className="flex justify-between items-center mb-5">
//                 <div>
//                   <h1 className="text-xl font-bold text-slate-800">
//                     Messages
//                   </h1>

//                   <p className="text-sm text-slate-400 mt-1">
//                     Connect with people
//                   </p>
//                 </div>

//                 <div className="bg-blue-50 text-blue-600 p-3 rounded-xl">
//                   <MessagesSquare size={22} />
//                 </div>
//               </div>

//               <div className="relative">
//                 <Search
//                   size={19}
//                   className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
//                 />

//                 <input
//                   type="text"
//                   value={search}
//                   onChange={(e) => setSearch(e.target.value)}
//                   placeholder="Search users..."
//                   className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//                 />
//               </div>

//             </div>

//             {/* Sidebar List */}
//             <div className="flex-1 overflow-y-auto">

//               {/* All Users */}
//               <div className="p-4 border-b border-slate-100">

//                 <div className="flex justify-between items-center mb-3">
//                   <h2 className="text-sm font-bold text-slate-700 flex items-center gap-2">
//                     <Users size={17} className="text-blue-600" />
//                     All Users
//                   </h2>

//                   <span className="text-xs text-slate-400">
//                     {filteredUsers.length}
//                   </span>
//                 </div>

//                 {loadingUsers ? (
//                   <div className="flex justify-center py-5">
//                     <Loader2 className="animate-spin text-blue-600" />
//                   </div>
//                 ) : search.trim().length === 0 ? (
//                   <p className="text-center text-sm text-slate-400 py-5">
//                     Search for a user to start chatting.
//                   </p>
//                 ) : filteredUsers.length === 0 ? (
//                   <p className="text-center text-sm text-slate-400 py-5">
//                     No users found.
//                   </p>
//                 ) : (
//                   <div className="space-y-1">

//                     {filteredUsers.map((item) => (
//                       <div
//                         key={item.id}
//                         className="flex items-center gap-3 p-3 rounded-xl hover:bg-blue-50 transition"
//                       >

//                         <div className="relative w-11 h-11 shrink-0">
//                           <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 text-blue-700 flex items-center justify-center font-bold">
//                             {getInitial(item.name)}
//                           </div>

//                           <span
//                             className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
//                               isUserOnline(item.id)
//                                 ? "bg-green-500"
//                                 : "bg-slate-400"
//                             }`}
//                           />
//                         </div>

//                         <div className="flex-1 min-w-0">
//                           <h3 className="text-sm font-semibold text-slate-800 truncate">
//                             {item.name}
//                           </h3>

//                           <p className="text-xs text-slate-400 truncate">
//                             @{item.username}
//                           </p>

//                           <p className={`text-xs ${
//                             isUserOnline(item.id)
//                               ? "text-green-600"
//                               : "text-slate-400"
//                           }`}>
//                             {isUserOnline(item.id)
//                               ? "Online"
//                               : "Offline"}
//                           </p>
//                         </div>

//                         <button
//                           onClick={() => startChat(item)}
//                           disabled={startingChat === item.id}
//                           className="bg-blue-600 text-white text-xs font-semibold px-3 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-1"
//                         >
//                           {startingChat === item.id ? (
//                             <Loader2
//                               size={14}
//                               className="animate-spin"
//                             />
//                           ) : (
//                             <MessageCircle size={14} />
//                           )}

//                           Message
//                         </button>

//                       </div>
//                     ))}

//                   </div>
//                 )}

//               </div>

//               {/* Existing Conversations */}
//               <div className="p-4">

//                 <h2 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
//                   <MessagesSquare size={17} className="text-blue-600" />
//                   Your Conversations
//                 </h2>

//                 {loadingChats ? (
//                   <div className="flex justify-center py-5">
//                     <Loader2 className="animate-spin text-blue-600" />
//                   </div>
//                 ) : filteredConversations.length === 0 ? (
//                   <p className="text-center text-sm text-slate-400 py-5">
//                     No conversations yet.
//                   </p>
//                 ) : (
//                   <div className="space-y-1">

//                     {filteredConversations.map((chat) => {
//                       const name = getChatName(chat);
//                       const conversationId = getChatId(chat);
//                       const chatUserId = getChatUserId(chat);
//                       const online = isUserOnline(chatUserId);

//                       return (
//                         <button
//                           key={conversationId}
//                           onClick={() => openChat(chat)}
//                           className={`w-full flex items-center gap-3 p-3 text-left rounded-xl hover:bg-blue-50 transition ${
//                             String(getChatId(selectedChat)) ===
//                             String(conversationId)
//                               ? "bg-blue-50"
//                               : ""
//                           }`}
//                         >

//                           <div className="relative w-11 h-11 shrink-0">
//                             <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
//                               {getInitial(name)}
//                             </div>

//                             <span
//                               className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
//                                 online
//                                   ? "bg-green-500"
//                                   : "bg-slate-400"
//                               }`}
//                             />
//                           </div>

//                           <div className="flex-1 min-w-0">
//                             <h3 className="text-sm font-semibold text-slate-800 truncate">
//                               {name}
//                             </h3>

//                             <p className="text-xs text-slate-400 truncate mt-1">
//                               {chat.last_message || "Start a conversation"}
//                             </p>

//                             <p className={`text-xs ${
//                               online
//                                 ? "text-green-600"
//                                 : "text-slate-400"
//                             }`}>
//                               {online ? "Online" : "Offline"}
//                             </p>
//                           </div>

//                         </button>
//                       );
//                     })}

//                   </div>
//                 )}

//               </div>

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
//                       onClick={() => {
//                         setSelectedChat(null);
//                         selectedChatRef.current = null;
//                         messagesRequestRef.current += 1;
//                       }}
//                       className="md:hidden text-slate-500"
//                     >
//                       <ArrowLeft size={22} />
//                     </button>

//                     <div className="relative w-11 h-11 shrink-0">
//                       <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
//                         {getInitial(getChatName(selectedChat))}
//                       </div>

//                       <span
//                         className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
//                           selectedUserOnline
//                             ? "bg-green-500"
//                             : "bg-slate-400"
//                         }`}
//                       />
//                     </div>

//                     <div>
//                       <h2 className="font-bold text-slate-800">
//                         {getChatName(selectedChat)}
//                       </h2>

//                       <p className={`text-xs ${
//                         selectedUserOnline
//                           ? "text-green-600"
//                           : "text-slate-400"
//                       }`}>
//                         {selectedUserOnline ? "Online" : "Offline"}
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
//                             className={`flex ${
//                               own
//                                 ? "justify-end"
//                                 : "justify-start"
//                             }`}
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
//                                   own
//                                     ? "text-blue-100"
//                                     : "text-slate-400"
//                                 }`}
//                               >
//                                 {item.created_at
//                                   ? new Date(
//                                       item.created_at
//                                     ).toLocaleTimeString([], {
//                                       hour: "2-digit",
//                                       minute: "2-digit",
//                                     })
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

//               /* Empty Chat */
//               <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-slate-50/50">

//                 <div className="w-24 h-24 rounded-3xl bg-blue-100 text-blue-600 flex items-center justify-center mb-6">
//                   <MessagesSquare size={44} />
//                 </div>

//                 <h2 className="text-2xl font-bold text-slate-800">
//                   Welcome to Chatboard
//                 </h2>

//                 <p className="text-slate-400 mt-3 max-w-sm leading-6">
//                   Select a user from the sidebar to start a conversation.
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
import { connectSocket, disconnectSocket } from "../services/socket";

function Chat() {
  const navigate = useNavigate();

  // User
  const [user] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });

  // States
  const [users, setUsers] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);

  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  const [onlineUsers, setOnlineUsers] = useState([]);
  const [socketConnected, setSocketConnected] = useState(false);

  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingChats, setLoadingChats] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [startingChat, setStartingChat] = useState(null);
  const [sending, setSending] = useState(false);

  const [error, setError] = useState("");

  // Refs
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const selectedChatRef = useRef(null);
  const messagesRequestRef = useRef(0);

  // Helpers
  const getChatId = (chat) => {
    return chat?.id ?? chat?.conversation_id;
  };

  // PostgreSQL TIMESTAMP WITHOUT TIME ZONE values are treated as UTC.
  // This is correct when the database stores UTC timestamps.
  const parseMessageDate = (date) => {
    if (!date) return null;

    if (date instanceof Date) return date;

    const value = String(date).trim();
    const hasTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(value);
    const normalized = value.includes("T") ? value : value.replace(" ", "T");

    return new Date(hasTimezone ? normalized : `${normalized}Z`);
  };

  const getMessageDate = (date) => {
    const parsed = parseMessageDate(date);
    if (!parsed || Number.isNaN(parsed.getTime())) return "";

    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(parsed);
  };

  const formatMessageTime = (date) => {
    const parsed = parseMessageDate(date);
    if (!parsed || Number.isNaN(parsed.getTime())) return "";

    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(parsed);
  };

  const getDateLabel = (date) => {
    const messageDate = getMessageDate(date);
    if (!messageDate) return "";

    const now = new Date();
    const today = getMessageDate(now);
    const yesterdayDate = new Date(now);
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = getMessageDate(yesterdayDate);

    if (messageDate === today) return "Today";
    if (messageDate === yesterday) return "Yesterday";

    const parsed = parseMessageDate(date);
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(parsed);
  };

  const getChatUserId = (chat) => {
    return Number(
      chat?.user_id ??
      chat?.other_user?.id ??
      chat?.otherUser?.id
    );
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

  const isUserOnline = (userId) => {
    return onlineUsers.includes(Number(userId));
  };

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

  // Fetch users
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

  // Fetch conversations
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

  // Socket connection and initial API calls
  useEffect(() => {
    const token = localStorage.getItem("accessToken");

    if (!token) return;

    fetchUsers();
    fetchConversations();

    const socket = connectSocket(token);

    if (!socket) return;

    socketRef.current = socket;

    // Connected
    const handleConnect = () => {
      console.log("Socket connected:", socket.id);
      setSocketConnected(true);
    };

    // Disconnected
    const handleDisconnect = () => {
      console.log("Socket disconnected");

      setSocketConnected(false);

      setOnlineUsers((prev) =>
        prev.filter(
          (id) => Number(id) !== Number(user?.id)
        )
      );
    };

    // Connection error
    const handleConnectError = (err) => {
      console.error("Socket connection error:", err.message);
      setSocketConnected(false);
    };

    // Initial online users
    const handleOnlineUsers = (userIds) => {
      setOnlineUsers(
        Array.isArray(userIds)
          ? userIds.map(Number)
          : []
      );
    };

    // User status update
    const handleUserStatus = ({ userId, status }) => {
      const id = Number(userId);

      setOnlineUsers((prev) => {
        if (status === "online") {
          return prev.includes(id)
            ? prev
            : [...prev, id];
        }

        return prev.filter((item) => item !== id);
      });
    };

    // Receive message
    const handleReceiveMessage = (newMessage) => {
      const currentChat = selectedChatRef.current;

      const conversationId =
        newMessage.conversation_id ??
        newMessage.conversationId;

      // Update currently opened chat
      if (
        currentChat &&
        String(conversationId) === String(currentChat.id)
      ) {
        setMessages((prev) => {
          const exists = prev.some(
            (item) =>
              String(item.id) === String(newMessage.id)
          );

          return exists
            ? prev
            : [...prev, newMessage];
        });
      }

      // Update sidebar without another API request
      setConversations((prev) => {
        const index = prev.findIndex(
          (chat) =>
            String(getChatId(chat)) ===
            String(conversationId)
        );

        if (index === -1) {
          // Conversation might be new on this client.
          // Refresh once to get its member details.
          fetchConversations();
          return prev;
        }

        const updated = [...prev];

        updated[index] = {
          ...updated[index],
          last_message: newMessage.message,
          last_message_time: newMessage.created_at,
        };

        const [latestChat] = updated.splice(index, 1);

        return [latestChat, ...updated];
      });
    };

    // Register listeners
    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);
    socket.on("online_users", handleOnlineUsers);
    socket.on("user_status", handleUserStatus);
    socket.on("receive_message", handleReceiveMessage);

    // Handle already-connected socket
    if (socket.connected) {
      setSocketConnected(true);
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.off("online_users", handleOnlineUsers);
      socket.off("user_status", handleUserStatus);
      socket.off("receive_message", handleReceiveMessage);

      socket.disconnect();

      socketRef.current = null;
    };
  }, []);

  // Open conversation
  const openChat = async (chat) => {
    const conversationId = getChatId(chat);

    if (!/^[1-9]\d*$/.test(String(conversationId ?? ""))) {
      console.error("Invalid conversation:", chat);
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

    // Prevent older request from replacing newer chat messages
    const requestId = ++messagesRequestRef.current;

    try {
      const response = await api.get(
        `/api/messages/${conversationId}`
      );

      const data = response.data?.data ?? response.data;

      const chatMessages = Array.isArray(data)
        ? data
        : data?.messages || [];

      if (requestId !== messagesRequestRef.current) {
        return;
      }

      setMessages((prev) => {
        // Preserve messages received while API request was running
        const merged = [...chatMessages];

        prev.forEach((item) => {
          const exists = merged.some(
            (msg) => String(msg.id) === String(item.id)
          );

          if (!exists) {
            merged.push(item);
          }
        });

        return merged;
      });

    } catch (err) {
      console.error("FETCH MESSAGES ERROR:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load messages."
      );

    } finally {
      if (requestId === messagesRequestRef.current) {
        setLoadingMessages(false);
      }
    }
  };

  // Create or open conversation
  const startChat = async (selectedUser) => {
    try {
      setStartingChat(selectedUser.id);
      setError("");

      const response = await api.post(
        "/api/conversations",
        {
          receiverId: Number(selectedUser.id),
        }
      );

      const conversationId =
        response.data?.data?.id ??
        response.data?.data?.conversation_id;

      if (
        !/^[1-9]\d*$/.test(String(conversationId ?? ""))
      ) {
        throw new Error(
          "Valid conversation ID not received."
        );
      }

      const chat = {
        id: Number(conversationId),
        other_user: selectedUser,
      };

      await fetchConversations();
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

    if (!message.trim() || !selectedChat || sending) {
      return;
    }

    const conversationId = getChatId(selectedChat);

    if (!socketRef.current?.connected) {
      setError("Chat server is not connected.");
      return;
    }

    setSending(true);
    setError("");

    const text = message.trim();

    socketRef.current.emit(
      "send_message",
      {
        conversationId: Number(conversationId),
        message: text,
      },
      (response) => {
        if (response?.success) {
          setMessage("");
        } else {
          setError(
            response?.message ||
            "Message sending failed."
          );
        }

        setSending(false);
      }
    );
  };

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // Logout
  const handleLogout = () => {
    disconnectSocket();

    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  // Filter users: only show after search
  const filteredUsers = users.filter((item) => {
    const isCurrentUser =
      String(item.id) === String(user?.id);

    const searchText =
      `${item.name || ""} ${item.username || ""}`;

    return (
      search.trim().length > 0 &&
      !isCurrentUser &&
      searchText
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    );
  });

  // Filter conversations
  const filteredConversations = conversations.filter((chat) =>
    getChatName(chat)
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Selected user online status
  const selectedUserOnline =
    selectedChat &&
    isUserOnline(getChatUserId(selectedChat));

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

              <p className={`text-xs ${
                socketConnected
                  ? "text-green-600"
                  : "text-slate-400"
              }`}>
                {socketConnected ? "Online" : "Connecting..."}
              </p>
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
                ) : search.trim().length === 0 ? (
                  <p className="text-center text-sm text-slate-400 py-5">
                    Search for a user to start chatting.
                  </p>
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

                        <div className="relative w-11 h-11 shrink-0">
                          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 text-blue-700 flex items-center justify-center font-bold">
                            {getInitial(item.name)}
                          </div>

                          <span
                            className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                              isUserOnline(item.id)
                                ? "bg-green-500"
                                : "bg-slate-400"
                            }`}
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-semibold text-slate-800 truncate">
                            {item.name}
                          </h3>

                          <p className="text-xs text-slate-400 truncate">
                            @{item.username}
                          </p>

                          <p className={`text-xs ${
                            isUserOnline(item.id)
                              ? "text-green-600"
                              : "text-slate-400"
                          }`}>
                            {isUserOnline(item.id)
                              ? "Online"
                              : "Offline"}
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
                      const chatUserId = getChatUserId(chat);
                      const online = isUserOnline(chatUserId);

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

                          <div className="relative w-11 h-11 shrink-0">
                            <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                              {getInitial(name)}
                            </div>

                            <span
                              className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                                online
                                  ? "bg-green-500"
                                  : "bg-slate-400"
                              }`}
                            />
                          </div>

                          <div className="flex-1 min-w-0">
                            <h3 className="text-sm font-semibold text-slate-800 truncate">
                              {name}
                            </h3>

                            <p className="text-xs text-slate-400 truncate mt-1">
                              {chat.last_message || "Start a conversation"}
                            </p>

                            <p className={`text-xs ${
                              online
                                ? "text-green-600"
                                : "text-slate-400"
                            }`}>
                              {online ? "Online" : "Offline"}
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
                        messagesRequestRef.current += 1;
                      }}
                      className="md:hidden text-slate-500"
                    >
                      <ArrowLeft size={22} />
                    </button>

                    <div className="relative w-11 h-11 shrink-0">
                      <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                        {getInitial(getChatName(selectedChat))}
                      </div>

                      <span
                        className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                          selectedUserOnline
                            ? "bg-green-500"
                            : "bg-slate-400"
                        }`}
                      />
                    </div>

                    <div>
                      <h2 className="font-bold text-slate-800">
                        {getChatName(selectedChat)}
                      </h2>

                      <p className={`text-xs ${
                        selectedUserOnline
                          ? "text-green-600"
                          : "text-slate-400"
                      }`}>
                        {selectedUserOnline ? "Online" : "Offline"}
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
                        const currentDate = getMessageDate(item.created_at);
                        const previousDate = index > 0
                          ? getMessageDate(messages[index - 1].created_at)
                          : null;
                        const showDateSeparator = currentDate && currentDate !== previousDate;

                        return (
                          <div key={item.id || index}>
                            {showDateSeparator && (
                              <div className="flex justify-center my-5">
                                <span className="px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-500 shadow-sm">
                                  {getDateLabel(item.created_at)}
                                </span>
                              </div>
                            )}

                            <div
                              className={`flex ${
                                own
                                  ? "justify-end"
                                  : "justify-start"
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
                                    own ? "text-blue-100" : "text-slate-400"
                                  }`}
                                >
                                  {formatMessageTime(item.created_at)}
                                </p>
                              </div>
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
