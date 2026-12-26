import React, { useContext, useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { signInWithPopup, signOut, onAuthStateChanged, updateProfile } from "firebase/auth";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { auth, provider, storage } from "../../utils/Firebase";
import { authDataContext } from "../context/authContext";
import { Toaster, toast } from "sonner";

import {
  FiMail,
  FiLock,
  FiUser,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiPhoneCall,
  FiMapPin,
  FiCheckCircle,
  FiLogOut,
  FiShield,
  FiLoader,
  FiUpload,
} from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { AnimatePresence, motion } from "framer-motion";

import axios from "axios";

const perks = [
  "Track your orders in real time",
  "Save your favourite products",
  "Faster checkout, every time",
];

const transition = {
  duration: 0.3,
  ease: [0.22, 1, 0.36, 1],
};

const successToastStyle = {
  background: "#FFFFFF",
  color: "#000000",
  border: "1px solid #dc2626",
};

function Field({ id, label, icon: Icon, rightSlot, ...props }) {
  return (
    <div>
      <label
        htmlFor={id}
        id={`${id}-label`}
        className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-black"
      >
        {label}
      </label>

      <div className="relative">
        <Icon
          size={18}
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-black/40"
        />

        <input
          id={id}
          aria-labelledby={`${id}-label`}
          required
          className="h-12 w-full rounded-lg border border-black/15 bg-white pl-11 pr-11 text-sm text-black transition-all duration-300 placeholder:text-black/40 hover:border-red-600/50 focus:border-red-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-red-600/15"
          {...props}
        />

        {rightSlot}
      </div>
    </div>
  );
}

export default function Contact() {
  const { serverUrl } = useContext(authDataContext);
  const location = useLocation();
  const [currentUser, setCurrentUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const isLogin = mode === "login";
  const loginRequired = location.state?.loginRequired;

  // Listen to Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoadingUser(false);
    });
    return () => unsubscribe();
  }, []);

  // Google Sign-In Handler
  const handleGoogleSignIn = async (action) => {
    if (isGoogleLoading) return;
    setIsGoogleLoading(true);
    setAuthError("");

    try {
      const { user } = await signInWithPopup(auth, provider);
      const idToken = await user.getIdToken();

      const { data } = await axios.post(
        `${serverUrl}/api/auth/googlelogin`,
        { idToken, action },
        { withCredentials: true },
      );

      toast.success(data.message || `Google ${action === "login" ? "Login" : "Sign Up"} successful!`, {
        style: successToastStyle,
      });
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Google authentication failed.";
      if (action === "signup" && error.response?.status === 409) {
        try {
          await signOut(auth);
          setCurrentUser(null);
        } catch (signOutError) {
          console.error("Failed to sign out after duplicate Google signup:", signOutError);
        }
        setMode("login");
      }
      setAuthError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  // Email/Password Submit Handler with Duplicate Email Check
  const handleSubmitAuth = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setAuthError("");
    setIsSubmitting(true);

    try {
      if (isLogin) {
        const { data } = await axios.post(
          serverUrl + "/api/auth/login",
          { email, password },
          { withCredentials: true },
        );
        toast.success(data.message || "Login successful!", {
          style: successToastStyle,
        });
      } else {
        const { data } = await axios.post(
          serverUrl + "/api/auth/registration",
          { name, email, password },
          { withCredentials: true },
        );
        toast.success(data.message || "Account created successfully!", {
          style: successToastStyle,
        });
      }
    } catch (error) {
      let errorMsg = error.response?.data?.message || error.response?.data?.error || error.message;

      if (
        errorMsg.toLowerCase().includes("email") ||
        errorMsg.toLowerCase().includes("already") ||
        errorMsg.toLowerCase().includes("exist")
      ) {
        errorMsg = "This email is already registered. Please login instead.";
      }

      setAuthError(errorMsg);
      toast.error(errorMsg, {
        style: { background: "#dc2626", color: "#FFFFFF", border: "1px solid #b91c1c" },
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Profile image upload handler
  const handleImageSelect = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];

    if (!file.type.startsWith("image/")) {
      toast.error("Sirf image file select karein.");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size 5MB se kam honi chahiye.");
      e.target.value = "";
      return;
    }

    setIsUploadingImage(true);
    try {
      const user = auth.currentUser;
      if (!user) {
        throw new Error("No authenticated user found.");
      }

      const storageRef = ref(storage, `profileImages/${user.uid}_${Date.now()}`);
      const uploadTask = uploadBytesResumable(storageRef, file);

      const snapshot = await new Promise((resolve, reject) => {
        const timeoutId = setTimeout(() => {
          clearTimeout(timeoutId);
          reject(new Error("Image upload timed out. Please check your connection and try again."));
          uploadTask.cancel();
        }, 60000);

        uploadTask.on(
          "state_changed",
          undefined,
          (error) => {
            clearTimeout(timeoutId);
            reject(error);
          },
          () => {
            clearTimeout(timeoutId);
            resolve(uploadTask.snapshot);
          },
        );
      });

      const downloadURL = await getDownloadURL(snapshot.ref);

      await updateProfile(user, { photoURL: downloadURL });
      setCurrentUser({ ...auth.currentUser });

      toast.success("Profile image updated successfully!", {
        style: successToastStyle,
      });
    } catch (error) {
      console.error("Image upload error:", error);
      toast.error("Failed to update image: " + (error.message || "Unknown error"));
    } finally {
      setIsUploadingImage(false);
      e.target.value = "";
    }
  };

  // Logout Handler
  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success("Logged out successfully!", {
        style: successToastStyle,
      });
    } catch (error) {
      toast.error("Logout failed: " + error.message);
    }
  };

  const switchMode = (nextMode) => {
    if (nextMode === mode) return;
    setShowPassword(false);
    setAuthError("");
    setMode(nextMode);
  };

  const passwordToggle = (
    <button
      type="button"
      onClick={() => setShowPassword((prev) => !prev)}
      aria-label={showPassword ? "Hide password" : "Show password"}
      className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-black/50 transition-colors hover:bg-[#F5F5F5] hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
    >
      {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
    </button>
  );

  if (loadingUser) {
    return null;
  }

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden border-t border-black/10 bg-[#F5F5F5] px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 overflow-hidden rounded-2xl border border-black/10 bg-white shadow-xl lg:grid-cols-5">

        {/* Left: Brand panel */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-red-600 p-7 text-white sm:p-10 lg:col-span-2 lg:p-12">
          <div className="relative">
            <a href="/" className="inline-block text-2xl font-extrabold tracking-tight text-white">
              Agista<span className="text-black">.</span>
            </a>

            <span className="mt-10 inline-flex rounded-full border border-white/40 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-white">
              {currentUser ? "User Dashboard" : "Get in touch"}
            </span>

            <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
              {currentUser ? (
                <>
                  Hello, <span className="text-black">{currentUser.displayName || "User"}</span>
                </>
              ) : isLogin ? (
                <>
                  Welcome <span className="text-black">back</span>
                </>
              ) : (
                <>
                  Join the <span className="text-black">community</span>
                </>
              )}
            </h2>

            <p className="mt-4 max-w-sm text-sm font-light leading-relaxed text-[#F5F5F5] sm:text-base">
              {currentUser
                ? "You are successfully logged in and authenticated with your account."
                : loginRequired
                  ? "Order place karne se pehle login ya account create karna zaroori hai."
                : "Modern promotional products for creative brands. Sign in or create an account to get started."}
            </p>

            {!currentUser && (
              <ul className="mt-8 space-y-3">
                {perks.map((perk) => (
                  <li key={perk} className="flex items-center gap-3 text-sm font-light text-[#F5F5F5]">
                    <FiCheckCircle size={18} className="shrink-0 text-white" />
                    {perk}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Contact information */}
          <div className="relative mt-10 space-y-4 border-t border-white/30 pt-8">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-red-600">
                <FiPhoneCall size={18} />
              </span>
              <div>
                <p className="text-xs font-light text-[#F5F5F5]/80">24/7 Support</p>
                <a href="tel:+1900818808" className="text-sm font-bold text-white transition-colors hover:text-black">
                  + 1900 818 808
                </a>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-red-600">
                <FiMapPin size={18} />
              </span>
              <div>
                <p className="text-xs font-light text-[#F5F5F5]/80">Address</p>
                <p className="text-sm font-light leading-relaxed text-white">
                  2118 Thornridge Cir., Syracuse,
                  <br />
                  Connecticut 35624
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Authentication panel OR Profile Dashboard */}
        <div className="flex min-w-0 flex-col justify-center bg-white p-6 sm:p-10 lg:col-span-3 lg:p-14">
          <div className="mx-auto w-full max-w-md">
            {currentUser ? (
              // --- USER PROFILE & LOGOUT VIEW ---
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={transition}
                className="space-y-6"
              >
                <div className="overflow-hidden rounded-xl border border-black/10 bg-[#F5F5F5] shadow-lg">
                  <div className="h-24 bg-black" />

                  <div className="px-6 pb-6 text-center">
                    {/* Avatar */}
                    <div className="relative mx-auto -mt-12 h-24 w-24">
                      <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-white shadow-xl ring-4 ring-white">
                        {currentUser.photoURL ? (
                          <img
                            src={currentUser.photoURL}
                            alt="Profile"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <FiUser size={42} className="text-red-600" />
                        )}

                        {isUploadingImage && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/70">
                            <FiLoader size={22} className="animate-spin text-white" />
                          </div>
                        )}
                      </div>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageSelect}
                        className="hidden"
                      />

                      <button
                        type="button"
                        disabled={isUploadingImage}
                        onClick={() => fileInputRef.current?.click()}
                        title="Upload from gallery"
                        className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-red-600 text-white shadow-lg ring-2 ring-white transition-transform hover:scale-110 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <FiUpload size={14} />
                      </button>
                    </div>

                    <h1 className="mt-4 text-2xl font-extrabold text-black">
                      {currentUser.displayName || "Valued Customer"}
                    </h1>
                    <p className="mt-1 text-sm font-light text-black/60">{currentUser.email}</p>

                    <span className="mt-3 inline-flex items-center gap-1 rounded-full border border-red-600 bg-white px-3.5 py-1 text-xs font-bold text-red-600">
                      <FiShield size={12} /> Active & Secured
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="group inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-md border-2 border-red-600 bg-red-600 text-sm font-bold uppercase tracking-wider text-white transition-all duration-300 hover:-translate-y-0.5 hover:border-black hover:bg-black active:translate-y-0 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                >
                  <FiLogOut size={18} />
                  Logout from Account
                </button>
              </motion.div>
            ) : (
              // --- LOGIN / SIGNUP FORM VIEW ---
              <>
                {/* Login / Signup tabs */}
                <div
                  role="tablist"
                  aria-label="Authentication"
                  className="grid grid-cols-2 rounded-lg border border-black/10 bg-[#F5F5F5] p-1"
                >
                  {[
                    { key: "login", label: "Login" },
                    { key: "signup", label: "Sign Up" },
                  ].map((tab) => {
                    const active = mode === tab.key;

                    return (
                      <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => switchMode(tab.key)}
                        className={`relative cursor-pointer rounded-md py-2.5 text-sm font-bold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 ${
                          active
                            ? "bg-red-600 text-white shadow-md"
                            : "text-black/60 hover:text-black"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Animated content */}
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={mode}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={transition}
                  >
                    {/* Heading */}
                    <div className="mt-8">
                      <div className="mb-4 h-1 w-12 bg-red-600" />
                      <h1 className="text-2xl font-extrabold tracking-tight text-black sm:text-3xl">
                        {isLogin ? "Login to your account" : "Create your account"}
                      </h1>

                      <p className="mt-2 text-sm font-light leading-relaxed text-black/60">
                        {isLogin
                          ? "Enter your details to access your account."
                          : "Fill in the details below to get started."}
                      </p>
                    </div>

                    {/* Google authentication */}
                    <AnimatePresence initial={false}>
                      <motion.div
                        key="google-auth"
                        initial={{ opacity: 0, height: 0, y: 8 }}
                        animate={{ opacity: 1, height: "auto", y: 0 }}
                        exit={{ opacity: 0, height: 0, y: -8 }}
                        transition={transition}
                        className="overflow-hidden"
                      >
                        <button
                          type="button"
                          disabled={isGoogleLoading}
                          onClick={() => handleGoogleSignIn(isLogin ? "login" : "signup")}
                          className={`mt-7 flex h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-lg border border-black/15 bg-white text-sm font-bold text-black shadow-sm transition-all duration-300 ${
                            isGoogleLoading
                              ? "cursor-not-allowed opacity-60"
                              : "hover:-translate-y-0.5 hover:border-red-600 hover:shadow-lg active:translate-y-0 active:scale-[0.99]"
                          } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600`}
                        >
                          <FcGoogle size={22} />
                          {isGoogleLoading
                            ? "Connecting to Google..."
                            : isLogin
                            ? "Log in with Google"
                            : "Sign up with Google"}
                        </button>
                      </motion.div>
                    </AnimatePresence>

                    {authError && (
                      <p className="mt-4 text-sm font-medium text-red-600" role="alert">
                        {authError}
                      </p>
                    )}

                    {/* Divider */}
                    <div className="mt-6 flex items-center gap-4">
                      <span className="h-px flex-1 bg-black/10" />
                      <span className="text-center text-xs font-semibold uppercase tracking-wider text-black/50">
                        {isLogin ? "Login with email" : "Or sign up with email"}
                      </span>
                      <span className="h-px flex-1 bg-black/10" />
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmitAuth} className="mt-6 space-y-5">
                      <AnimatePresence initial={false}>
                        {!isLogin && (
                          <motion.div
                            key="signup-name"
                            initial={{ opacity: 0, height: 0, y: 8 }}
                            animate={{ opacity: 1, height: "auto", y: 0 }}
                            exit={{ opacity: 0, height: 0, y: -8 }}
                            transition={transition}
                            className="overflow-hidden"
                          >
                            <Field
                              onChange={(e) => setName(e.target.value)}
                              value={name}
                              id="signup-name"
                              label="Full Name"
                              icon={FiUser}
                              type="text"
                              name="name"
                              placeholder="John Doe"
                              autoComplete="name"
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <Field
                        onChange={(e) => setEmail(e.target.value)}
                        value={email}
                        id={`${mode}-email`}
                        label="Email Address"
                        icon={FiMail}
                        type="email"
                        name="email"
                        placeholder="you@example.com"
                        autoComplete="email"
                      />

                      <Field
                        onChange={(e) => setPassword(e.target.value)}
                        value={password}
                        id={`${mode}-password`}
                        label="Password"
                        icon={FiLock}
                        type={showPassword ? "text" : "password"}
                        name="password"
                        placeholder="Enter your password"
                        autoComplete={isLogin ? "current-password" : "new-password"}
                        rightSlot={passwordToggle}
                      />

                      {/* Login options */}
                      {isLogin ? (
                        <div className="flex items-center justify-between gap-4">
                          <label className="flex cursor-pointer items-center gap-2 text-sm font-light text-black/70">
                            <input
                              type="checkbox"
                              name="remember"
                              className="h-4 w-4 rounded border-black/30 bg-white accent-red-600"
                            />
                            Remember me
                          </label>

                          <a
                            href="/forgot-password"
                            className="text-sm font-semibold text-red-600 transition-colors hover:text-black"
                          >
                            Forgot password?
                          </a>
                        </div>
                      ) : (
                        <label className="flex cursor-pointer items-start gap-2 text-sm font-light leading-relaxed text-black/70">
                          <input
                            type="checkbox"
                            name="terms"
                            required
                            className="mt-1 h-4 w-4 shrink-0 rounded border-black/30 bg-white accent-red-600"
                          />
                          <span>
                            I agree to the{" "}
                            <a href="/terms" className="font-semibold text-red-600 hover:text-black">
                              Terms
                            </a>{" "}
                            and{" "}
                            <a href="/privacy" className="font-semibold text-red-600 hover:text-black">
                              Privacy Policy
                            </a>
                            .
                          </span>
                        </label>
                      )}

                      {/* Submit button */}
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className={`group inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-md border-2 border-red-600 bg-red-600 text-sm font-bold uppercase tracking-wider text-white transition-all duration-300 ${
                          isSubmitting
                            ? "cursor-not-allowed opacity-60"
                            : "hover:-translate-y-0.5 hover:bg-white hover:text-red-600 hover:shadow-xl active:translate-y-0 active:scale-[0.99]"
                        } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600`}
                      >
                        {isSubmitting ? "Processing..." : isLogin ? "Login" : "Create Account"}
                        <FiArrowRight
                          size={18}
                          className="transition-transform duration-300 group-hover:translate-x-1.5"
                        />
                      </button>
                    </form>

                    {/* Switch mode */}
                    <p className="mt-6 text-center text-sm font-light text-black/70">
                      {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
                      <button
                        type="button"
                        onClick={() => switchMode(isLogin ? "signup" : "login")}
                        className="cursor-pointer font-bold text-red-600 transition-colors hover:text-black focus-visible:underline focus-visible:outline-none"
                      >
                        {isLogin ? "Sign up" : "Login"}
                      </button>
                    </p>
                  </motion.div>
                </AnimatePresence>
              </>
            )}
          </div>
        </div>
      </div>

      <Toaster
        position="top-right"
        closeButton
        expand={false}
        duration={4000}
        visibleToasts={3}
        toastOptions={{
          style: {
            borderRadius: "12px",
            padding: "18px 22px",
            fontSize: "14px",
            fontWeight: "600",
            background: "#FFFFFF",
            color: "#000000",
            border: "1px solid #dc2626",
            boxShadow: "0 10px 25px rgba(0, 0, 0, 0.12)",
          },
          classNames: {
            error: "bg-red-600 text-white border-red-700",
            success: "bg-white text-black border-red-600",
          },
          descriptionStyle: {
            color: "#555555",
            fontSize: "12px",
            fontWeight: "400",
          },
        }}
      />
    </section>
  );
}