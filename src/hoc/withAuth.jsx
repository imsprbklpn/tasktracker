import { useNavigate } from "react-router-dom";

/**
 * HOC for showing protected UI only to authenticated users.
 */
export function withAuth(WrappedComponent) {
  return function AuthGuard(props) {
    const { isAuthenticated, ...rest } = props;

    if (!isAuthenticated) {
      return <AccessDenied />;
    }

    return <WrappedComponent {...rest} />;
  };
}

function AccessDenied() {
  const navigate = useNavigate();

  return (
    <div className="accessDenied">
      <div className="accessDeniedIcon">Lock</div>
      <h2 className="accessDeniedTitle">Access Denied</h2>
      <p className="accessDeniedSub">
        You need to be logged in to view this page.
      </p>
      <button className="btn primary" onClick={() => navigate("/")}>
        &lt;- Go to Home
      </button>
    </div>
  );
}
