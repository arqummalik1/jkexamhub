import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const title = (searchParams.get("title") || "JKExamHub — J&K Exams, Syllabuses & Alerts").slice(0, 110);
  const board = (searchParams.get("board") || "JKSSB · JKBOPEE · JKPSC · HIGH COURT").slice(0, 42);
  const type = (searchParams.get("type") || "Verified Exam Portal").slice(0, 32);

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #0b162c 0%, #132c5c 55%, #1769ff 100%)",
          padding: "56px 64px",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              backgroundColor: "rgba(255,255,255,0.14)",
              border: "1px solid rgba(255,255,255,0.28)",
              padding: "10px 22px",
              borderRadius: "999px",
              fontSize: "20px",
              fontWeight: 700,
              letterSpacing: "0.06em",
              color: "#dbeafe",
            }}
          >
            <span>{board.toUpperCase()}</span>
          </div>
          <div
            style={{
              display: "flex",
              backgroundColor: "#10b981",
              color: "#022c22",
              padding: "8px 20px",
              borderRadius: "999px",
              fontSize: "19px",
              fontWeight: 800,
            }}
          >
            {type}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            marginTop: "24px",
          }}
        >
          <div
            style={{
              fontSize: title.length > 68 ? "44px" : "52px",
              fontWeight: 800,
              lineHeight: 1.15,
              color: "#ffffff",
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: "24px", color: "#bfdbfe", fontWeight: 500 }}>
            Notifications · Official PDFs · Post-Wise Syllabus · Study Notes · Mock Tests
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.2)",
            paddingTop: "24px",
            fontSize: "22px",
            color: "#93c5fd",
            fontWeight: 700,
          }}
        >
          <span>JKExamHub.in</span>
          <span>Jammu &amp; Kashmir Unified Exam Portal</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
