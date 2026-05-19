import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { withAuth } from "../hoc/withAuth";

// Простой компонент для оборачивания
function SecretPage() {
  return <div>Secret Content</div>;
}

const ProtectedPage = withAuth(SecretPage);

function renderWithRouter(ui) {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
}

describe("withAuth (HOC)", () => {
  test("показывает компонент если isAuthenticated=true", () => {
    renderWithRouter(<ProtectedPage isAuthenticated={true} />);
    expect(screen.getByText("Secret Content")).toBeInTheDocument();
  });

  test("скрывает компонент если isAuthenticated=false", () => {
    renderWithRouter(<ProtectedPage isAuthenticated={false} />);
    expect(screen.queryByText("Secret Content")).not.toBeInTheDocument();
  });

  test("показывает сообщение об ограничении если не авторизован", () => {
    renderWithRouter(<ProtectedPage isAuthenticated={false} />);
    expect(screen.getByText(/access denied/i)).toBeInTheDocument();
  });

  test("показывает кнопку возврата если не авторизован", () => {
    renderWithRouter(<ProtectedPage isAuthenticated={false} />);
    expect(screen.getByRole("button", { name: /go to home/i })).toBeInTheDocument();
  });

  test("передаёт остальные props в обёрнутый компонент", () => {
    function PageWithProps({ title }) {
      return <div>{title}</div>;
    }
    const Protected = withAuth(PageWithProps);
    renderWithRouter(<Protected isAuthenticated={true} title="My Page" />);
    expect(screen.getByText("My Page")).toBeInTheDocument();
  });
});