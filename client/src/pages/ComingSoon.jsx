import "./Dashboard.css";

function ComingSoon({ title, children }) {
  return (
    <div className="dash">
      <div className="dash-content">
        <div className="dash-heading">
          <h1>{title}</h1>
        </div>
        <section className="panel">
          <p>{children}</p>
        </section>
      </div>
    </div>
  );
}

export default ComingSoon;