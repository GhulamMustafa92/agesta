import { render, screen, fireEvent, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import axios from "axios";
import Contact from "../Contact";
import { authDataContext } from "../../context/authContext";

// ---------- Mocks ----------
const mocks = vi.hoisted(() => ({
  authUser: null,
  unsubscribe: vi.fn(),
  firebaseAuth: { currentUser: null },
  provider: { name: "google" },
  signInWithPopup: vi.fn(),
  signOut: vi.fn(),
  onAuthStateChanged: vi.fn(),
  updateProfile: vi.fn(),
  ref: vi.fn(),
  uploadBytesResumable: vi.fn(),
  getDownloadURL: vi.fn(),
  toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("firebase/auth", () => ({
  signInWithPopup: mocks.signInWithPopup,
  signOut: mocks.signOut,
  onAuthStateChanged: mocks.onAuthStateChanged,
  updateProfile: mocks.updateProfile,
}));

vi.mock("firebase/storage", () => ({
  ref: mocks.ref,
  uploadBytesResumable: mocks.uploadBytesResumable,
  getDownloadURL: mocks.getDownloadURL,
}));

vi.mock("../../../utils/Firebase", () => ({
  auth: mocks.firebaseAuth,
  provider: mocks.provider,
  storage: { name: "storage" },
}));

vi.mock("axios", () => ({ default: { post: vi.fn() } }));

vi.mock("sonner", () => ({
  toast: mocks.toast,
  Toaster: () => null,
}));

vi.mock("framer-motion", () => ({
  AnimatePresence: ({ children }) => <>{children}</>,
  motion: {
    div: ({ children, initial, animate, exit, transition, ...rest }) => (
      <div {...rest}>{children}</div>
    ),
  },
}));

// ---------- Helpers ----------
const SERVER = "http://api.test";

const USER = {
  uid: "u1",
  displayName: "Ali",
  email: "ali@test.com",
  photoURL: "http://img/old.png",
};

const renderContact = ({ user = null, state } = {}) => {
  mocks.authUser = user;
  return render(
    <MemoryRouter initialEntries={[{ pathname: "/contact", state }]}>
      <authDataContext.Provider value={{ serverUrl: SERVER }}>
        <Contact />
      </authDataContext.Provider>
    </MemoryRouter>,
  );
};

const fillLogin = async () => {
  await userEvent.type(screen.getByLabelText("Email Address"), "ali@test.com");
  await userEvent.type(screen.getByLabelText("Password"), "secret123");
};

const goSignup = () =>
  userEvent.click(screen.getByRole("tab", { name: "Sign Up" }));

const fillSignup = async () => {
  await userEvent.type(screen.getByLabelText("Full Name"), "Ali Raza");
  await fillLogin();
};

beforeEach(() => {
  vi.resetAllMocks();
  mocks.authUser = null;
  mocks.firebaseAuth.currentUser = null;
  mocks.onAuthStateChanged.mockImplementation((_auth, cb) => {
    cb(mocks.authUser);
    return mocks.unsubscribe;
  });
});

// ---------- Auth state ----------
describe("Contact - auth state", () => {
  test("renders nothing while auth state is loading", () => {
    mocks.onAuthStateChanged.mockImplementation(() => mocks.unsubscribe);
    const { container } = renderContact();
    expect(container).toBeEmptyDOMElement();
  });

  test("unsubscribes from auth listener on unmount", () => {
    const { unmount } = renderContact();
    unmount();
    expect(mocks.unsubscribe).toHaveBeenCalledTimes(1);
  });
});

// ---------- Logged out ----------
describe("Contact - logged out view", () => {
  test("shows login form by default", () => {
    renderContact();

    expect(
      screen.getByRole("heading", { name: /login to your account/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /welcome back/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Login" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.queryByLabelText("Full Name")).not.toBeInTheDocument();
    expect(screen.getByText("Remember me")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /forgot password/i }),
    ).toHaveAttribute("href", "/forgot-password");
  });

  test("shows perks and contact info", () => {
    renderContact();

    expect(screen.getByText("Get in touch")).toBeInTheDocument();
    expect(
      screen.getByText("Track your orders in real time"),
    ).toBeInTheDocument();
    expect(screen.getByText("+ 1900 818 808")).toHaveAttribute(
      "href",
      "tel:+1900818808",
    );
  });

  test("shows login required message when redirected from cart", () => {
    renderContact({ state: { loginRequired: true } });
    expect(screen.getByText(/login ya account create karna zaroori/i)).toBeInTheDocument();
  });

  test("does not show login required message normally", () => {
    renderContact();
    expect(screen.queryByText(/zaroori hai/i)).not.toBeInTheDocument();
  });

  test("Sign Up tab shows signup form", async () => {
    renderContact();
    await goSignup();

    expect(
      screen.getByRole("heading", { name: /create your account/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /join the community/i }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Full Name")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: /i agree/i })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Create Account" }),
    ).toBeInTheDocument();
  });

  test("bottom link switches between signup and login", async () => {
    renderContact();

    await userEvent.click(screen.getByRole("button", { name: "Sign up" }));
    expect(screen.getByLabelText("Full Name")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Login" , exact: true }));
    expect(screen.queryByLabelText("Full Name")).not.toBeInTheDocument();
  });

  test("password toggle shows and hides password", async () => {
    renderContact();

    const input = screen.getByLabelText("Password");
    expect(input).toHaveAttribute("type", "password");

    await userEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(input).toHaveAttribute("type", "text");

    await userEvent.click(screen.getByRole("button", { name: "Hide password" }));
    expect(input).toHaveAttribute("type", "password");
  });
});

// ---------- Email / password ----------
describe("Contact - email login", () => {
  test("submits credentials and shows success toast", async () => {
    axios.post.mockResolvedValueOnce({ data: { message: "Welcome back!" } });
    renderContact();
    await fillLogin();

    await userEvent.click(screen.getByRole("button", { name: "Login" }));

    expect(axios.post).toHaveBeenCalledWith(
      `${SERVER}/api/auth/login`,
      { email: "ali@test.com", password: "secret123" },
      { withCredentials: true },
    );
    expect(mocks.toast.success).toHaveBeenCalledWith(
      "Welcome back!",
      expect.any(Object),
    );
  });

  test("falls back to default success message", async () => {
    axios.post.mockResolvedValueOnce({ data: {} });
    renderContact();
    await fillLogin();

    await userEvent.click(screen.getByRole("button", { name: "Login" }));

    expect(mocks.toast.success).toHaveBeenCalledWith(
      "Login successful!",
      expect.any(Object),
    );
  });

  test("does not submit when fields are empty", async () => {
    renderContact();
    await userEvent.click(screen.getByRole("button", { name: "Login" }));
    expect(axios.post).not.toHaveBeenCalled();
  });

  test("shows server error message", async () => {
    axios.post.mockRejectedValueOnce({
      response: { data: { message: "Wrong password" } },
    });
    renderContact();
    await fillLogin();

    await userEvent.click(screen.getByRole("button", { name: "Login" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Wrong password");
    expect(mocks.toast.error).toHaveBeenCalledWith(
      "Wrong password",
      expect.any(Object),
    );
  });

  test("shows 'already registered' message for duplicate account error", async () => {
    axios.post.mockRejectedValueOnce({
      response: { data: { message: "User already exists" } },
    });
    renderContact();
    await fillLogin();

    await userEvent.click(screen.getByRole("button", { name: "Login" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "This email is already registered. Please login instead.",
    );
  });

  test("falls back to error.message when server sends no message", async () => {
    axios.post.mockRejectedValueOnce(new Error("Network Error"));
    renderContact();
    await fillLogin();

    await userEvent.click(screen.getByRole("button", { name: "Login" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Network Error");
  });

  test("button shows Processing... and is disabled while pending", async () => {
    axios.post.mockReturnValueOnce(new Promise(() => {}));
    renderContact();
    await fillLogin();

    await userEvent.click(screen.getByRole("button", { name: "Login" }));

    const btn = await screen.findByRole("button", { name: /processing/i });
    expect(btn).toBeDisabled();
  });

  test("switching tab clears the error", async () => {
    axios.post.mockRejectedValueOnce({
      response: { data: { message: "Wrong password" } },
    });
    renderContact();
    await fillLogin();
    await userEvent.click(screen.getByRole("button", { name: "Login" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();

    await goSignup();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

describe("Contact - email signup", () => {
  test("submits name, email and password", async () => {
    axios.post.mockResolvedValueOnce({ data: { message: "Account ready" } });
    renderContact();
    await goSignup();
    await fillSignup();
    await userEvent.click(screen.getByRole("checkbox", { name: /i agree/i }));

    await userEvent.click(screen.getByRole("button", { name: "Create Account" }));

    expect(axios.post).toHaveBeenCalledWith(
      `${SERVER}/api/auth/registration`,
      { name: "Ali Raza", email: "ali@test.com", password: "secret123" },
      { withCredentials: true },
    );
    expect(mocks.toast.success).toHaveBeenCalledWith(
      "Account ready",
      expect.any(Object),
    );
  });

  test("terms checkbox is required", async () => {
    renderContact();
    await goSignup();
    await fillSignup();

    await userEvent.click(screen.getByRole("button", { name: "Create Account" }));

    expect(axios.post).not.toHaveBeenCalled();
  });

  test("terms and privacy links are present", async () => {
    renderContact();
    await goSignup();

    expect(screen.getByRole("link", { name: "Terms" })).toHaveAttribute("href", "/terms");
    expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute(
      "href",
      "/privacy",
    );
  });
});

// ---------- Google ----------
describe("Contact - Google auth", () => {
  const mockGoogleUser = () =>
    mocks.signInWithPopup.mockResolvedValueOnce({
      user: { getIdToken: vi.fn().mockResolvedValue("token-123") },
    });

  test("google login sends idToken with action login", async () => {
    mockGoogleUser();
    axios.post.mockResolvedValueOnce({ data: { message: "Google ok" } });
    renderContact();

    await userEvent.click(
      screen.getByRole("button", { name: /log in with google/i }),
    );

    expect(mocks.signInWithPopup).toHaveBeenCalledWith(
      mocks.firebaseAuth,
      mocks.provider,
    );
    expect(axios.post).toHaveBeenCalledWith(
      `${SERVER}/api/auth/googlelogin`,
      { idToken: "token-123", action: "login" },
      { withCredentials: true },
    );
    expect(mocks.toast.success).toHaveBeenCalledWith(
      "Google ok",
      expect.any(Object),
    );
  });

  test("google signup sends action signup", async () => {
    mockGoogleUser();
    axios.post.mockResolvedValueOnce({ data: {} });
    renderContact();
    await goSignup();

    await userEvent.click(
      screen.getByRole("button", { name: /sign up with google/i }),
    );

    expect(axios.post).toHaveBeenCalledWith(
      `${SERVER}/api/auth/googlelogin`,
      { idToken: "token-123", action: "signup" },
      { withCredentials: true },
    );
    expect(mocks.toast.success).toHaveBeenCalledWith(
      "Google Sign Up successful!",
      expect.any(Object),
    );
  });

  test("duplicate google signup (409) signs out and switches to login", async () => {
    mockGoogleUser();
    axios.post.mockRejectedValueOnce({
      response: { status: 409, data: { message: "Account exists" } },
    });
    mocks.signOut.mockResolvedValueOnce();
    renderContact();
    await goSignup();

    await userEvent.click(
      screen.getByRole("button", { name: /sign up with google/i }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent("Account exists");
    expect(mocks.signOut).toHaveBeenCalledWith(mocks.firebaseAuth);
    expect(
      screen.getByRole("heading", { name: /login to your account/i }),
    ).toBeInTheDocument();
  });

  test("shows error when popup is closed", async () => {
    mocks.signInWithPopup.mockRejectedValueOnce(new Error("popup closed"));
    renderContact();

    await userEvent.click(
      screen.getByRole("button", { name: /log in with google/i }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent("popup closed");
    expect(mocks.toast.error).toHaveBeenCalledWith("popup closed");
    expect(axios.post).not.toHaveBeenCalled();
  });

  test("button is disabled and shows loading text while connecting", async () => {
    mocks.signInWithPopup.mockReturnValueOnce(new Promise(() => {}));
    renderContact();

    await userEvent.click(
      screen.getByRole("button", { name: /log in with google/i }),
    );

    const btn = await screen.findByRole("button", {
      name: /connecting to google/i,
    });
    expect(btn).toBeDisabled();
  });
});

// ---------- Logged in ----------
describe("Contact - logged in view", () => {
  test("shows user dashboard with name, email and status", () => {
    renderContact({ user: USER });

    expect(screen.getByText("User Dashboard")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Hello, Ali");
    expect(screen.getByRole("heading", { level: 1, name: "Ali" })).toBeInTheDocument();
    expect(screen.getByText("ali@test.com")).toBeInTheDocument();
    expect(screen.getByText(/active & secured/i)).toBeInTheDocument();
    expect(screen.getByAltText("Profile")).toHaveAttribute("src", "http://img/old.png");
  });

  test("hides login form and perks", () => {
    renderContact({ user: USER });

    expect(screen.queryByRole("tab")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Email Address")).not.toBeInTheDocument();
    expect(screen.queryByText("Track your orders in real time")).not.toBeInTheDocument();
  });

  test("uses fallbacks when name and photo are missing", () => {
    renderContact({ user: { uid: "u2", email: "x@test.com" } });

    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Hello, User");
    expect(screen.getByRole("heading", { level: 1, name: "Valued Customer" })).toBeInTheDocument();
    expect(screen.queryByAltText("Profile")).not.toBeInTheDocument();
  });

  test("logout signs out and shows success toast", async () => {
    mocks.signOut.mockResolvedValueOnce();
    renderContact({ user: USER });

    await userEvent.click(screen.getByRole("button", { name: /logout from account/i }));

    expect(mocks.signOut).toHaveBeenCalledWith(mocks.firebaseAuth);
    expect(mocks.toast.success).toHaveBeenCalledWith(
      "Logged out successfully!",
      expect.any(Object),
    );
  });

  test("logout failure shows error toast", async () => {
    mocks.signOut.mockRejectedValueOnce(new Error("boom"));
    renderContact({ user: USER });

    await userEvent.click(screen.getByRole("button", { name: /logout from account/i }));

    expect(mocks.toast.error).toHaveBeenCalledWith("Logout failed: boom");
  });
});

// ---------- Profile image upload ----------
describe("Contact - profile image upload", () => {
  const getFileInput = (container) => container.querySelector('input[type="file"]');

  const makeFile = (type = "image/png", size) => {
    const file = new File(["x"], "pic.png", { type });
    if (size) Object.defineProperty(file, "size", { value: size });
    return file;
  };

  const selectFile = (container, file) =>
    fireEvent.change(getFileInput(container), { target: { files: [file] } });

  // Upload task jo foran complete ho jaye
  const successfulUpload = () => {
    mocks.ref.mockReturnValue("storageRef");
    mocks.uploadBytesResumable.mockReturnValue({
      snapshot: { ref: "snapRef" },
      cancel: vi.fn(),
      on: (_evt, _next, _err, complete) => complete(),
    });
    mocks.getDownloadURL.mockResolvedValue("http://img/new.png");
    mocks.updateProfile.mockImplementation(async (user, { photoURL }) => {
      user.photoURL = photoURL;
    });
  };

  beforeEach(() => {
    mocks.firebaseAuth.currentUser = { ...USER };
  });

  test("rejects non-image files", () => {
    const { container } = renderContact({ user: USER });

    selectFile(container, makeFile("application/pdf"));

    expect(mocks.toast.error).toHaveBeenCalledWith("Sirf image file select karein.");
    expect(mocks.uploadBytesResumable).not.toHaveBeenCalled();
  });

  test("rejects images larger than 5MB", () => {
    const { container } = renderContact({ user: USER });

    selectFile(container, makeFile("image/png", 6 * 1024 * 1024));

    expect(mocks.toast.error).toHaveBeenCalledWith("Image size 5MB se kam honi chahiye.");
    expect(mocks.uploadBytesResumable).not.toHaveBeenCalled();
  });

  test("uploads image, updates profile and shows new photo", async () => {
    successfulUpload();
    const { container } = renderContact({ user: USER });

    selectFile(container, makeFile());

    expect(await screen.findByAltText("Profile")).toHaveAttribute(
      "src",
      "http://img/new.png",
    );
    expect(mocks.ref).toHaveBeenCalledWith(
      { name: "storage" },
      expect.stringMatching(/^profileImages\/u1_\d+$/),
    );
    expect(mocks.updateProfile).toHaveBeenCalledWith(
      expect.objectContaining({ uid: "u1" }),
      { photoURL: "http://img/new.png" },
    );
    expect(mocks.toast.success).toHaveBeenCalledWith(
      "Profile image updated successfully!",
      expect.any(Object),
    );
  });

  test("shows error toast when upload fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.ref.mockReturnValue("storageRef");
    mocks.uploadBytesResumable.mockReturnValue({
      cancel: vi.fn(),
      on: (_evt, _next, error) => error(new Error("storage/unauthorized")),
    });
    const { container } = renderContact({ user: USER });

    selectFile(container, makeFile());

    await screen.findByAltText("Profile");
    expect(mocks.toast.error).toHaveBeenCalledWith(
      "Failed to update image: storage/unauthorized",
    );
    expect(mocks.updateProfile).not.toHaveBeenCalled();
  });

  test("shows error when no authenticated firebase user", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.firebaseAuth.currentUser = null;
    const { container } = renderContact({ user: USER });

    selectFile(container, makeFile());

    await screen.findByAltText("Profile");
    expect(mocks.toast.error).toHaveBeenCalledWith(
      "Failed to update image: No authenticated user found.",
    );
  });

  test("upload button is disabled while uploading", async () => {
    mocks.ref.mockReturnValue("storageRef");
    mocks.uploadBytesResumable.mockReturnValue({
      cancel: vi.fn(),
      on: () => {}, // kabhi complete nahi hoga
    });
    const { container } = renderContact({ user: USER });

    selectFile(container, makeFile());

    expect(await screen.findByTitle("Upload from gallery")).toBeDisabled();
  });

  test("upload times out after 60 seconds and cancels the task", async () => {
    vi.useFakeTimers();
    vi.spyOn(console, "error").mockImplementation(() => {});
    const cancel = vi.fn();
    mocks.ref.mockReturnValue("storageRef");
    mocks.uploadBytesResumable.mockReturnValue({ cancel, on: () => {} });
    const { container } = renderContact({ user: USER });

    selectFile(container, makeFile());
    await act(async () => {
      vi.advanceTimersByTime(60001);
    });

    expect(cancel).toHaveBeenCalled();
    expect(mocks.toast.error).toHaveBeenCalledWith(
      expect.stringContaining("timed out"),
    );
    vi.useRealTimers();
  });
});