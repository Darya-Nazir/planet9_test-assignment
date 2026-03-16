import { render } from "@testing-library/react";
import { App } from "../app/App";

describe("App", () => {
  it("renders the stage 1 shell", () => {
    const { getByRole, getByText } = render(<App />);

    expect(
      getByRole("heading", { name: "Planet9 Wallet Dashboard" }),
    ).toBeInTheDocument();
    expect(getByText("Stage 1")).toBeInTheDocument();
  });
});
