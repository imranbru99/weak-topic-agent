import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          background: "#f3ead7",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          border: "2px solid #2a2118",
        }}
      >
        <div style={{ width: 20, height: 2, background: "#c4312c", marginBottom: 7 }} />
      </div>
    ),
    size,
  );
}
