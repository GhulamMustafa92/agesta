import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Collection from "../Collection";
import { shopDataContext } from "../../context/shopContext";

// ---------- Test data ----------
const PRODUCTS = [
  {
    _id: "p1",
    name: "Black Shirt",
    category: "Men",
    subCategory: "Topwear",
    price: 1000,
    date: 3,
    bestSeller: true,
    image1: "/shirt1.jpg",
    image2: "/shirt2.jpg",
  },
  {
    _id: "p2",
    name: "Blue Jeans",
    category: "Men",
    subCategory: "Bottomwear",
    price: 3000,
    date: 1,
    image1: "/jeans1.jpg",
    image2: "/jeans2.jpg",
  },
  {
    _id: "p3",
    name: "Red Dress",
    category: "Women",
    subCategory: "Topwear",
    price: 2000,
    date: 2,
    image1: "/dress1.jpg", // image2 nahi hai (fallback test)
  },
];

const renderCollection = (ctx = {}) =>
  render(
    <MemoryRouter>
      <shopDataContext.Provider
        value={{ product: PRODUCTS, loading: false, error: "", currency: "PKR", ...ctx }}
      >
        <Collection />
      </shopDataContext.Provider>
    </MemoryRouter>,
  );

// Grid ke product names (order ke sath)
const productNames = () =>
  screen
    .queryAllByRole("link")
    .map((link) => within(link).getByRole("heading").textContent);

const showingText = () => screen.getByText(/showing/i);

// ---------- Tests ----------
describe("Collection - rendering", () => {
  test("renders page heading and all products", () => {
    renderCollection();

    expect(
      screen.getByRole("heading", { name: /explore our collection/i }),
    ).toBeInTheDocument();
    expect(productNames()).toEqual(["Black Shirt", "Blue Jeans", "Red Dress"]);
    expect(showingText()).toHaveTextContent("Showing 3 of 3 items");
  });

  test("each product links to its detail page", () => {
    renderCollection();

    const links = screen.getAllByRole("link");
    expect(links[0]).toHaveAttribute("href", "/collection/p1");
    expect(links[1]).toHaveAttribute("href", "/collection/p2");
  });

  test("shows price with currency", () => {
    renderCollection();

    expect(screen.getByText(/PKR\s*1,?000/)).toBeInTheDocument();
    expect(screen.getByText(/PKR\s*3,?000/)).toBeInTheDocument();
  });

  test("shows category and sub category label", () => {
    renderCollection();
    expect(screen.getByText("Men · Topwear")).toBeInTheDocument();
  });

  test("shows Best Seller badge only on best seller products", () => {
    renderCollection();
    expect(screen.getAllByText("Best Seller")).toHaveLength(1);
  });

  test("uses image1 as hover image when image2 is missing", () => {
    renderCollection();

    const [first, second] = screen.getAllByAltText("Red Dress");
    expect(first).toHaveAttribute("src", "/dress1.jpg");
    expect(second).toHaveAttribute("src", "/dress1.jpg");
  });

  test("builds filter options from product data without duplicates", () => {
    renderCollection();

    expect(screen.getByRole("checkbox", { name: "Men" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Women" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Topwear" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Bottomwear" })).toBeInTheDocument();
    expect(screen.getAllByRole("checkbox")).toHaveLength(4);
  });
});

describe("Collection - search", () => {
  test("filters products by name", async () => {
    renderCollection();

    await userEvent.type(
      screen.getByRole("searchbox", { name: /search products/i }),
      "jeans",
    );

    expect(productNames()).toEqual(["Blue Jeans"]);
    expect(showingText()).toHaveTextContent("Showing 1 of 3 items");
  });

  test("search is case insensitive", async () => {
    renderCollection();

    await userEvent.type(
      screen.getByRole("searchbox", { name: /search products/i }),
      "RED",
    );

    expect(productNames()).toEqual(["Red Dress"]);
  });

  test("shows empty state when nothing matches", async () => {
    renderCollection();

    await userEvent.type(
      screen.getByRole("searchbox", { name: /search products/i }),
      "zzzz",
    );

    expect(screen.getByText("No products found")).toBeInTheDocument();
    expect(showingText()).toHaveTextContent("Showing 0 of 3 items");
  });
});

describe("Collection - category filters", () => {
  test("filters by one category", async () => {
    renderCollection();

    await userEvent.click(screen.getByRole("checkbox", { name: "Men" }));

    expect(productNames()).toEqual(["Black Shirt", "Blue Jeans"]);
  });

  test("selecting two categories shows both", async () => {
    renderCollection();

    await userEvent.click(screen.getByRole("checkbox", { name: "Men" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "Women" }));

    expect(productNames()).toHaveLength(3);
  });

  test("category and sub category filters work together", async () => {
    renderCollection();

    await userEvent.click(screen.getByRole("checkbox", { name: "Men" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "Topwear" }));

    expect(productNames()).toEqual(["Black Shirt"]);
  });

  test("unchecking a filter removes it", async () => {
    renderCollection();

    const men = screen.getByRole("checkbox", { name: "Men" });
    await userEvent.click(men);
    expect(productNames()).toHaveLength(2);

    await userEvent.click(screen.getByRole("checkbox", { name: "Men" }));
    expect(productNames()).toHaveLength(3);
  });

  test("search and filter combine", async () => {
    renderCollection();

    await userEvent.click(screen.getByRole("checkbox", { name: "Men" }));
    await userEvent.type(
      screen.getByRole("searchbox", { name: /search products/i }),
      "shirt",
    );

    expect(productNames()).toEqual(["Black Shirt"]);
  });
});

describe("Collection - clear filters", () => {
  test("clear button is hidden when no filter is active", () => {
    renderCollection();
    expect(
      screen.queryByRole("button", { name: /clear all filters/i }),
    ).not.toBeInTheDocument();
  });

  test("clear button resets search and checkboxes", async () => {
    renderCollection();

    await userEvent.click(screen.getByRole("checkbox", { name: "Men" }));
    await userEvent.type(
      screen.getByRole("searchbox", { name: /search products/i }),
      "shirt",
    );
    expect(productNames()).toEqual(["Black Shirt"]);

    await userEvent.click(
      screen.getByRole("button", { name: /clear all filters/i }),
    );

    expect(screen.getByRole("searchbox", { name: /search products/i })).toHaveValue("");
    expect(screen.getByRole("checkbox", { name: "Men" })).not.toBeChecked();
    expect(productNames()).toHaveLength(3);
    expect(
      screen.queryByRole("button", { name: /clear all filters/i }),
    ).not.toBeInTheDocument();
  });
});

describe("Collection - sorting", () => {
  const sortBy = (value) =>
    userEvent.selectOptions(
      screen.getByRole("combobox", { name: /sort products/i }),
      value,
    );

  test("default (relevant) keeps original order", () => {
    renderCollection();
    expect(productNames()).toEqual(["Black Shirt", "Blue Jeans", "Red Dress"]);
  });

  test("price low to high", async () => {
    renderCollection();
    await sortBy("low");
    expect(productNames()).toEqual(["Black Shirt", "Red Dress", "Blue Jeans"]);
  });

  test("price high to low", async () => {
    renderCollection();
    await sortBy("high");
    expect(productNames()).toEqual(["Blue Jeans", "Red Dress", "Black Shirt"]);
  });

  test("newest first", async () => {
    renderCollection();
    await sortBy("newest");
    expect(productNames()).toEqual(["Black Shirt", "Red Dress", "Blue Jeans"]);
  });

  test("sorting does not change the original order after switching back", async () => {
    renderCollection();
    await sortBy("high");
    await sortBy("relevant");
    expect(productNames()).toEqual(["Black Shirt", "Blue Jeans", "Red Dress"]);
  });
});

describe("Collection - loading, error and empty states", () => {
test("shows 8 skeleton cards while loading", () => {
  const { container } = renderCollection({ loading: true });

  expect(container.querySelectorAll("div.animate-pulse")).toHaveLength(8);
  expect(screen.queryAllByRole("link")).toHaveLength(0);
  expect(screen.queryByText("No products found")).not.toBeInTheDocument();
});

  test("shows error message and no products", () => {
    renderCollection({ error: "Server down" });

    expect(screen.getByRole("alert")).toHaveTextContent("Server down");
    expect(screen.queryAllByRole("link")).toHaveLength(0);
    expect(screen.queryByText("No products found")).not.toBeInTheDocument();
  });

  test("shows empty state when product list is empty", () => {
    renderCollection({ product: [] });

    expect(screen.getByText("No products found")).toBeInTheDocument();
    expect(showingText()).toHaveTextContent("Showing 0 of 0 items");
    expect(screen.getAllByText("No options available")).toHaveLength(2);
  });
});

describe("Collection - mobile filters toggle", () => {
  test("filters sidebar is hidden by default and toggles on click", async () => {
    renderCollection();

    const sidebar = screen.getByRole("complementary");
    expect(sidebar).toHaveClass("hidden");

    await userEvent.click(screen.getByRole("button", { name: /^filters$/i }));
    expect(sidebar).toHaveClass("block");

    await userEvent.click(screen.getByRole("button", { name: /^filters$/i }));
    expect(sidebar).toHaveClass("hidden");
  });
});