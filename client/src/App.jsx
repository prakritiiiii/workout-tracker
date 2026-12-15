function App() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#0f172a",
        color: "#f8fafc",
        fontFamily: "system-ui, -apple-system, sans-serif",
        textAlign: "center",
        padding: "20px",
      }}
    >
      <style>
        {`
          @keyframes flipHourglass {
            0%, 40% { transform: rotate(0deg); }
            50%, 90% { transform: rotate(180deg); }
            100% { transform: rotate(360deg); }
          }
          .hourglass {
            font-size: 4rem;
            display: inline-block;
            animation: flipHourglass 3s ease-in-out infinite;
            margin-bottom: 16px;
          }
        `}
      </style>

      <div className="hourglass" role="img" aria-label="Hourglass">
        ⏳
      </div>

      <h1 style={{ fontSize: "2.2rem", margin: "0 0 12px 0" }}>
        RepForge is Rebuilding
      </h1>

      <p style={{ fontSize: "1.1rem", color: "#94a3b8", maxWidth: "420px", margin: 0 }}>
        We are currently recreating the platform from the ground up. Check back soon!
      </p>
    </div>
  );
}

export default App;
