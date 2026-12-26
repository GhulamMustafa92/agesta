import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { Menu, Bell } from "lucide-react";
import { authDataContext } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";

const SIZES = ["S", "M", "L", "XL", "XXL"];

function ImageBox({ id, image, setImage }) {
  return (
    <label
      htmlFor={id}
      className="flex h-28 w-28 cursor-pointer items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-red-400 bg-red-50 transition hover:border-red-600 hover:bg-red-100"
    >
      {image ? (
        <img
          src={URL.createObjectURL(image)}
          alt={id}
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="text-4xl font-light text-red-500">+</span>
      )}
      <input
        id={id}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => setImage(e.target.files[0])}
      />
    </label>
  );
}

export default function Add() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { serverUrl } = useContext(authDataContext);
  const navigate = useNavigate();

  const [image1, setImage1] = useState();
  const [image2, setImage2] = useState();
  const [image3, setImage3] = useState();
  const [image4, setImage4] = useState();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Men");
  const [subCategory, setSubCategory] = useState("TopWear");
  const [sizes, setSizes] = useState([]);
  const [bestSeller, setBestSeller] = useState(false);
  const [loading, setLoading] = useState(false);

  const toggleSize = (s) =>
    setSizes((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s],
    );

  const resetForm = () => {
    setImage1(undefined);
    setImage2(undefined);
    setImage3(undefined);
    setImage4(undefined);
    setName("");
    setDescription("");
    setPrice("");
    setCategory("Men");
    setSubCategory("TopWear");
    setSizes([]);
    setBestSeller(false);
  };

  const handleLogOut = async () => {
    try {
      await axios.get(`${serverUrl}/api/auth/logout`, {
        withCredentials: true,
      });
      toast("Logout Successfully");
      navigate("/login");
    } catch (err) {
      toast.error("Logout failed. Try Again.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!image1 || !image2 || !image3 || !image4) {
      toast.error("Please select all 4 images!");
      return;
    }
    if (sizes.length === 0) {
      toast.error("Select at least one product size.");
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("name", name);
      formData.append("description", description);
      formData.append("price", price);
      formData.append("category", category);
      formData.append("subCategory", subCategory);
      formData.append("bestSeller", bestSeller);
      formData.append("size", JSON.stringify(sizes));
      formData.append("image1", image1);
      formData.append("image2", image2);
      formData.append("image3", image3);
      formData.append("image4", image4);

      await axios.post(`${serverUrl}/api/product/addproduct`, formData, {
        withCredentials: true,
      });

      toast.success("Product added successfully!");
      resetForm();
    } catch (err) {
      console.log(err);
      toast.error(err.response?.data?.message || "Product could not be added.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-black outline-none transition placeholder:text-black/40 hover:border-red-600/50 focus:border-red-600 focus:bg-white focus:ring-4 focus:ring-red-600/15";

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-black antialiased">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        <Sidebar onLogout={handleLogOut} />
      </aside>

      {/* Mobile sidebar */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMenuOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-64 shadow-2xl">
            <Sidebar
              onClose={() => setMenuOpen(false)}
              onLogout={handleLogOut}
            />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-black/10 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded-md text-black/70 hover:text-red-600 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-black/10 bg-white text-black/70 transition hover:border-red-600/50 hover:text-red-600"
            >
              <Bell className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-red-500 to-red-700 text-sm font-bold text-white">
                A
              </div>
              <div className="hidden leading-tight sm:block">
                <p className="text-sm font-semibold">Admin</p>
                <p className="text-[11px] text-black/50">Super Admin</p>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="p-4 sm:p-6 max-w-4xl">
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-6 rounded-2xl border border-black/5 bg-white p-6 shadow-sm sm:p-8"
          >
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Add <span className="text-red-600">Product</span>
              </h1>
              <div className="mt-2 h-1 w-12 rounded-full bg-red-600" />
              <p className="mt-2 text-sm text-black/60">
                Store mein naya product shamil karne ke liye details bharein.
              </p>
            </div>

            <div>
              <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-black/70">
                Upload Images (4 Required)
              </p>
              <div className="flex flex-wrap gap-3">
                <ImageBox id="image1" image={image1} setImage={setImage1} />
                <ImageBox id="image2" image={image2} setImage={setImage2} />
                <ImageBox id="image3" image={image3} setImage={setImage3} />
                <ImageBox id="image4" image={image4} setImage={setImage4} />
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-black/70">
                Product Name
              </p>
              <input
                type="text"
                className={inputClass}
                placeholder="Type product name here"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div>
              <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-black/70">
                Product Description
              </p>
              <textarea
                rows={4}
                className={inputClass}
                placeholder="Write detailed description here"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-black/70">
                  Category
                </p>
                <select
                  className={inputClass}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="Men">Men</option>
                  <option value="Women">Women</option>
                  <option value="Kids">Kids</option>
                </select>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-black/70">
                  Sub Category
                </p>
                <select
                  className={inputClass}
                  value={subCategory}
                  onChange={(e) => setSubCategory(e.target.value)}
                >
                  <option value="TopWear">TopWear</option>
                  <option value="BottomWear">BottomWear</option>
                  <option value="WinterWear">WinterWear</option>
                </select>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-black/70">
                  Price (PKR)
                </p>
                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  placeholder="2000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-black/70">
                Product Sizes
              </p>
              <div className="flex flex-wrap gap-2.5">
                {SIZES.map((s) => (
                  <button
                    type="button"
                    key={s}
                    onClick={() => toggleSize(s)}
                    className={`rounded-lg border px-4 py-2 text-xs font-bold transition ${
                      sizes.includes(s)
                        ? "border-red-600 bg-red-600 text-white shadow-sm"
                        : "border-black/15 bg-white text-black/70 hover:border-red-400 hover:text-red-600"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-sm font-semibold text-black">
              <input
                type="checkbox"
                className="h-4 w-4 rounded accent-red-600"
                checked={bestSeller}
                onChange={() => setBestSeller((prev) => !prev)}
              />
              Mark as Best Seller
            </label>

            <button
              type="submit"
              disabled={loading}
              className="flex h-12 w-full items-center justify-center rounded-lg bg-red-600 font-bold uppercase tracking-widest text-white shadow-lg shadow-red-600/30 transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Adding Product..." : "Add Product"}
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}