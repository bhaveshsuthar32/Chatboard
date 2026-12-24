
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerAPI } from "../services/api";

import {
  MessageCircle,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  MessagesSquare,
} from "lucide-react";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Handle Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  // Register Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const {
      name,
      username,
      email,
      password,
      confirmPassword,
    } = formData;

    if (
      !name.trim() ||
      !username.trim() ||
      !email.trim() ||
      !password ||
      !confirmPassword
    ) {
      setError("Please fill all fields.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await registerAPI({
        name: name.trim(),
        username: username.trim(),
        email: email.trim(),
        password,
      });

      if (!response.success) {
        throw new Error(response.message || "Registration failed.");
      }

      // Clear Form
      setFormData({
        name: "",
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
      });

      // Redirect to Login
      navigate("/login", {
        replace: true,
        state: {
          successMessage: response.message,
        },
      });

    } catch (err) {
      console.error("REGISTER ERROR:", err);
      console.error("SERVER RESPONSE:", err.response?.data);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">

      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-xl overflow-hidden grid md:grid-cols-2">

        {/* Left Design */}
        <div className="hidden md:flex flex-col justify-between bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 p-12 text-white relative overflow-hidden">

          <div className="absolute w-72 h-72 bg-white/10 rounded-full -top-20 -right-20" />
          <div className="absolute w-80 h-80 bg-white/10 rounded-full -bottom-32 -left-20" />

          <Link to="/" className="relative flex items-center gap-3">
            <div className="bg-white/20 p-3 rounded-xl">
              <MessageCircle size={28} />
            </div>
            <span className="text-2xl font-bold">Chatboard</span>
          </Link>

          <div className="relative">

            <div className="bg-white/15 backdrop-blur-md rounded-2xl p-6 mb-8 border border-white/20">

              <div className="flex items-center gap-3 mb-6">
                <div className="bg-white/20 p-3 rounded-full">
                  <MessagesSquare size={24} />
                </div>

                <div>
                  <h3 className="font-semibold">Chatboard</h3>
                  <p className="text-blue-100 text-sm">
                    Connect with everyone
                  </p>
                </div>

                <span className="ml-auto w-3 h-3 bg-green-400 rounded-full" />
              </div>

              <div className="bg-white/20 rounded-xl rounded-tl-none p-4 text-sm mb-4 max-w-[85%]">
                Welcome to Chatboard! 👋
              </div>

              <div className="bg-white text-blue-700 rounded-xl rounded-tr-none p-4 text-sm ml-auto max-w-[85%]">
                Let's start chatting! 😊
              </div>

            </div>

            <h1 className="text-4xl font-bold leading-tight">
              Your People.
              <br />
              Your Messages.
              <br />
              <span className="text-blue-200">One Place.</span>
            </h1>

            <p className="text-blue-100 mt-5 leading-7">
              Create your account and experience
              simple, fast and real-time messaging.
            </p>

          </div>

          <p className="relative text-sm text-blue-200">
            © 2026 Chatboard. All rights reserved.
          </p>

        </div>

        {/* Right Register Form */}
        <div className="flex items-center justify-center p-7 sm:p-12 lg:p-14">

          <div className="w-full max-w-md">

            {/* Mobile Logo */}
            <Link to="/" className="md:hidden flex items-center gap-2 mb-8">
              <div className="bg-blue-600 text-white p-2 rounded-xl">
                <MessageCircle size={25} />
              </div>

              <span className="text-2xl font-bold text-slate-800">
                Chat<span className="text-blue-600">board</span>
              </span>
            </Link>

            <div className="mb-7">
              <p className="text-blue-600 font-semibold text-sm mb-3">
                GET STARTED
              </p>

              <h2 className="text-3xl font-bold text-slate-900">
                Create an account
              </h2>

              <p className="text-slate-500 mt-3">
                Join Chatboard and start connecting with people.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Name */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Full Name
                </label>

                <div className="relative">
                  <User size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                    className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                  />
                </div>
              </div>

              {/* Username */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Username
                </label>

                <div className="relative">
                  <User size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="Choose a username"
                    autoComplete="username"
                    required
                    className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Email Address
                </label>

                <div className="relative">
                  <Mail size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    autoComplete="email"
                    required
                    className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Password
                </label>

                <div className="relative">
                  <Lock size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Minimum 8 characters"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    className="w-full pl-12 pr-12 py-3 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Confirm Password
                </label>

                <div className="relative">
                  <Lock size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    required
                    className="w-full pl-12 pr-12 py-3 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                  >
                    {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-xl">
                  {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-3.5 rounded-xl font-semibold hover:bg-blue-700 transition shadow-lg shadow-blue-200 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight size={19} />
                  </>
                )}
              </button>

            </form>

            <p className="text-center text-sm text-slate-500 mt-7">
              Already have an account?{" "}
              <Link to="/login" className="text-blue-600 font-semibold">
                Login
              </Link>
            </p>

            <div className="text-center mt-6">
              <Link to="/" className="text-sm text-slate-400 hover:text-blue-600">
                ← Back to Home
              </Link>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}

export default Register;
