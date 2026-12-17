import React from "react";

const ResponseMessage = ({ message }) => {
  return (
    <div
      role="status"
      style={{
        position: "fixed",
        bottom: 20,
        left: "50%",
        transform: "translateX(-50%)",
        backgroundColor: "#72ff89",
        padding: "10px 20px",
        borderRadius: "20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
      className="w-64 md:w-80 lg:w-96"
    >
      <svg
        aria-hidden="true"
        width="30"
        height="30"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#166534"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M8 12.5l2.5 2.5L16 9.5" />
      </svg>
      <span
        className="text-sm md:text-lg lg:text-xl"
        style={{ marginLeft: "10px", fontWeight: "500" }}
      >
        {message}
      </span>
    </div>
  );
};

export default ResponseMessage;
