import { useNavigate } from "react-router-dom";

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="notFound">
      <div className="notFoundCode">404</div>
      <h2 className="notFoundTitle">Page not found</h2>
      <p className="notFoundSub">
        This page does not exist. Check the URL or return to the dashboard.
      </p>
      <button className="btn primary" onClick={() => navigate("/")}>
        &lt;- Back to dashboard
      </button>
    </div>
  );
}
