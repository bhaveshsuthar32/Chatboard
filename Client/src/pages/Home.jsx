
// import { Link } from "react-router-dom";
// import { MessageCircle, LogIn, MessagesSquare } from "lucide-react";

// function Home() {
//   const token = localStorage.getItem("accessToken");

//   return (
//     <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
//       <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg p-8 text-center">

//         <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-5">
//           <MessageCircle size={34} />
//         </div>

//         <h1 className="text-3xl font-bold text-gray-800">
//           Welcome to Chatboard
//         </h1>

//         <p className="text-gray-500 mt-3">
//           Connect with people and enjoy simple, fast and real-time messaging.
//         </p>

//         <div className="flex flex-col gap-3 mt-8">

//           {!token && (
//             <Link
//               to="/login"
//               className="flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition"
//             >
//               <LogIn size={20} />
//               Login
//             </Link>
//           )}

//           <Link
//             to={token ? "/chat" : "/login"}
//             className="flex items-center justify-center gap-2 border border-blue-600 text-blue-600 py-3 rounded-lg hover:bg-blue-50 transition"
//           >
//             <MessagesSquare size={20} />
//             {token ? "Open Chat" : "Login to Chat"}
//           </Link>

//         </div>

//         <p className="text-xs text-gray-400 mt-8">
//           Chatboard © 2026
//         </p>

//       </div>
//     </div>
//   );
// }

// export default Home;










import { Link } from "react-router-dom";
import {
  MessageCircle,
  LogIn,
  MessagesSquare,
  Zap,
  ShieldCheck,
  Users,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

function Home() {
  const token = localStorage.getItem("accessToken");

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Header */}
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

          <Link to="/" className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-2 rounded-xl">
              <MessageCircle size={25} />
            </div>
            <span className="text-2xl font-bold text-slate-800">
              Chat<span className="text-blue-600">board</span>
            </span>
          </Link>

          <nav className="flex items-center gap-3">
            <Link
              to={token ? "/chat" : "/login"}
              className="hidden sm:flex items-center gap-2 px-5 py-2.5 text-slate-700 font-medium hover:text-blue-600 transition"
            >
              <MessagesSquare size={18} />
              Chat
            </Link>

            <Link
              to={token ? "/chat" : "/login"}
              className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-blue-700 transition shadow-md shadow-blue-200"
            >
              {token ? "Open Chat" : "Login"}
              <ArrowRight size={18} />
            </Link>
          </nav>

        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6">

        <section className="grid lg:grid-cols-2 gap-14 items-center py-20 lg:py-28">

          {/* Left Content */}
          <div>

            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-full text-sm font-medium mb-7">
              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
              Simple. Fast. Real-time.
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 leading-tight">
              Conversations
              <br />
              made <span className="text-blue-600">simple.</span>
            </h1>

            <p className="text-slate-500 text-lg mt-6 leading-8 max-w-lg">
              Connect with your people, share your thoughts
              and enjoy seamless real-time messaging with
              Chatboard.
            </p>

            <div className="flex flex-wrap gap-4 mt-9">

              <Link
                to={token ? "/chat" : "/login"}
                className="flex items-center gap-2 bg-blue-600 text-white px-7 py-3.5 rounded-xl font-semibold hover:bg-blue-700 transition shadow-lg shadow-blue-200"
              >
                <MessagesSquare size={20} />
                Start Chatting
                <ArrowRight size={18} />
              </Link>

              {!token && (
                <Link
                  to="/login"
                  className="flex items-center gap-2 bg-white border border-gray-200 text-slate-700 px-7 py-3.5 rounded-xl font-semibold hover:bg-gray-100 transition"
                >
                  <LogIn size={20} />
                  Login
                </Link>
              )}

            </div>

            <div className="flex flex-wrap gap-5 mt-10 text-sm text-slate-500">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-green-500" />
                Easy to use
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-green-500" />
                Real-time chat
              </span>
            </div>

          </div>

          {/* Right Static Chat Design */}
          <div className="relative">

            <div className="absolute inset-0 bg-blue-200 blur-3xl opacity-30 rounded-full"></div>

            <div className="relative bg-white rounded-3xl shadow-2xl border border-gray-100 p-5 sm:p-7">

              {/* Chat Header */}
              <div className="flex items-center justify-between border-b border-gray-100 pb-5">

                <div>
                  <h2 className="text-xl font-bold text-slate-800">
                    Messages
                  </h2>
                  <p className="text-sm text-slate-400 mt-1">
                    Your conversations
                  </p>
                </div>

                <div className="bg-blue-50 text-blue-600 p-3 rounded-xl">
                  <MessagesSquare size={22} />
                </div>

              </div>

              {/* User 1 */}
              <div className="flex items-center gap-3 py-5 border-b border-gray-100">
                <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold">
                  JD
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-800">John Doe</h3>
                  <p className="text-sm text-slate-400 truncate">
                    Hey! How are you doing?
                  </p>
                </div>
                <span className="w-2.5 h-2.5 bg-green-500 rounded-full"></span>
              </div>

              {/* User 2 */}
              <div className="flex items-center gap-3 py-5 border-b border-gray-100">
                <div className="w-12 h-12 rounded-full bg-pink-100 flex items-center justify-center text-pink-600 font-bold">
                  SA
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-800">Sarah Adams</h3>
                  <p className="text-sm text-slate-400 truncate">
                    Let's catch up soon!
                  </p>
                </div>
                <span className="w-2.5 h-2.5 bg-green-500 rounded-full"></span>
              </div>

              {/* User 3 */}
              <div className="flex items-center gap-3 py-5">
                <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold">
                  MK
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-800">Michael King</h3>
                  <p className="text-sm text-slate-400 truncate">
                    Thanks for your help!
                  </p>
                </div>
                <span className="w-2.5 h-2.5 bg-gray-300 rounded-full"></span>
              </div>

              {/* Chat Preview */}
              <div className="bg-slate-50 rounded-2xl p-4 mt-2">
                <p className="text-xs text-slate-400 font-medium mb-4">
                  CHAT PREVIEW
                </p>

                <div className="flex justify-start mb-3">
                  <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-none px-4 py-3 text-sm text-slate-600">
                    Hey! Welcome to Chatboard 👋
                  </div>
                </div>

                <div className="flex justify-end mb-3">
                  <div className="bg-blue-600 text-white rounded-2xl rounded-tr-none px-4 py-3 text-sm">
                    Nice! Let's start chatting.
                  </div>
                </div>

                <div className="flex justify-start">
                  <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-none px-4 py-3 text-sm text-slate-600">
                    Sounds great! 😊
                  </div>
                </div>
              </div>

            </div>

            {/* Floating Badge */}
            <div className="absolute -bottom-5 -left-5 bg-white shadow-xl rounded-2xl px-5 py-3 flex items-center gap-3">
              <div className="bg-green-100 text-green-600 p-2 rounded-lg">
                <Zap size={20} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">
                  Real-time
                </p>
                <p className="text-xs text-slate-400">
                  Instant messaging
                </p>
              </div>
            </div>

          </div>

        </section>

        {/* Features */}
        <section className="pb-20">

          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-slate-800">
              Everything you need to connect
            </h2>
            <p className="text-slate-500 mt-3">
              Simple features for better conversations.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-6">

            <div className="bg-white border border-gray-100 p-7 rounded-2xl hover:shadow-lg transition">
              <div className="bg-blue-50 text-blue-600 w-12 h-12 rounded-xl flex items-center justify-center mb-5">
                <Zap size={24} />
              </div>
              <h3 className="font-bold text-lg text-slate-800">
                Real-time Messaging
              </h3>
              <p className="text-slate-500 text-sm mt-2 leading-6">
                Send and receive messages instantly with seamless communication.
              </p>
            </div>

            <div className="bg-white border border-gray-100 p-7 rounded-2xl hover:shadow-lg transition">
              <div className="bg-purple-50 text-purple-600 w-12 h-12 rounded-xl flex items-center justify-center mb-5">
                <ShieldCheck size={24} />
              </div>
              <h3 className="font-bold text-lg text-slate-800">
                Secure Conversations
              </h3>
              <p className="text-slate-500 text-sm mt-2 leading-6">
                Keep your conversations protected with secure authentication.
              </p>
            </div>

            <div className="bg-white border border-gray-100 p-7 rounded-2xl hover:shadow-lg transition">
              <div className="bg-pink-50 text-pink-600 w-12 h-12 rounded-xl flex items-center justify-center mb-5">
                <Users size={24} />
              </div>
              <h3 className="font-bold text-lg text-slate-800">
                Connect with People
              </h3>
              <p className="text-slate-500 text-sm mt-2 leading-6">
                Stay connected and enjoy conversations in one simple place.
              </p>
            </div>

          </div>

        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 bg-white py-6">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-slate-500 text-sm">
            © 2026 Chatboard. All rights reserved.
          </p>
          <p className="text-slate-400 text-sm">
            Made for better conversations ❤️
          </p>
        </div>
      </footer>

    </div>
  );
}

export default Home;
