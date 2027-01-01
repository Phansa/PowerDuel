import React from "react";
export default function Table({ board, children, mode = "", duration = 1 }) {
  return (
    <div
      ref={board}
      className={"arena " + mode}
      style={{ "--duration": duration + "s" }}
    >
      {children}
    </div>
  );
}
