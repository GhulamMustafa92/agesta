import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import Home from "../Home";

// Carousel ko fake karo: slides + arrows + indicators render kare
const carouselProps = vi.fn();
const onPrev = vi.fn();
const onNext = vi.fn();
const onIndicator = vi.fn();

vi.mock("react-responsive-carousel", () => ({
  Carousel: (props) => {
    carouselProps(props);
    const items = Array.isArray(props.children)
      ? props.children
      : [props.children];
    return (
      <div data-testid="carousel">
        {props.renderArrowPrev(onPrev, true, "previous slide")}
        {items}
        {props.renderArrowNext(onNext, true, "next slide")}
        <ul>
          {items.map((_, i) =>
            props.renderIndicator(onIndicator, i === 0, i, "slide item"),
          )}
        </ul>
      </div>
    );
  },
}));

vi.mock("react-responsive-carousel/lib/styles/carousel.min.css", () => ({}));
vi.mock("../Category", () => ({ default: () => <div>Category Section</div> }));
vi.mock("../Brand", () => ({ default: () => <div>Brand Section</div> }));

beforeEach(() => {
  vi.clearAllMocks();
});

describe("Home page", () => {
  test("renders both hero slides with title, tag and text", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", {
        name: /fresh picks, delivered to your door/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: /up to 40% off on top categories/i,
      }),
    ).toBeInTheDocument();

    expect(screen.getByText("New Arrivals")).toBeInTheDocument();
    expect(screen.getByText("Limited Offer")).toBeInTheDocument();
    expect(
      screen.getByText(/discover this season's best products/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/grab exclusive deals before they're gone/i),
    ).toBeInTheDocument();
  });

  test("CTA buttons link to the correct pages", () => {
    render(<Home />);

    expect(screen.getByRole("link", { name: /shop now/i })).toHaveAttribute(
      "href",
      "/shop",
    );
    expect(screen.getByRole("link", { name: /view offers/i })).toHaveAttribute(
      "href",
      "/offers",
    );
  });

  test("each slide uses its background image", () => {
    render(<Home />);

    const slide = screen
      .getByRole("heading", { name: /fresh picks/i })
      .closest("div[style]");

    expect(slide.style.backgroundImage).toContain("back1");
  });

  test("renders Category and Brand sections", () => {
    render(<Home />);

    expect(screen.getByText("Category Section")).toBeInTheDocument();
    expect(screen.getByText("Brand Section")).toBeInTheDocument();
  });

  test("carousel is configured with autoplay and infinite loop", () => {
    render(<Home />);

    const props = carouselProps.mock.calls[0][0];
    expect(props.autoPlay).toBe(true);
    expect(props.infiniteLoop).toBe(true);
    expect(props.interval).toBe(5000);
    expect(props.showThumbs).toBe(false);
    expect(props.showStatus).toBe(false);
  });

  test("prev and next arrows call their handlers", async () => {
    render(<Home />);

    await userEvent.click(
      screen.getByRole("button", { name: /previous slide/i }),
    );
    await userEvent.click(screen.getByRole("button", { name: /next slide/i }));

    expect(onPrev).toHaveBeenCalledTimes(1);
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  test("renders one indicator per slide and handles click", async () => {
    render(<Home />);

    const indicators = screen.getAllByRole("button", { name: /slide item/i });
    expect(indicators).toHaveLength(2);

    await userEvent.click(indicators[1]);
    expect(onIndicator).toHaveBeenCalledTimes(1);
  });

  test("first indicator is highlighted as selected", () => {
    render(<Home />);

    const [first, second] = screen.getAllByRole("button", {
      name: /slide item/i,
    });
    expect(first).toHaveClass("w-8", "bg-red-600");
    expect(second).toHaveClass("w-2");
  });

  test("main landmark is present", () => {
    render(<Home />);
    const main = screen.getByRole("main");
    expect(within(main).getByTestId("carousel")).toBeInTheDocument();
  });
});