import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { portfolio } from "@/config/portfolio";
import Mark from "@/components/ui/Mark";
import { title } from "@/lib/site";

export const alt = title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const font = await readFile(
    join(
      process.cwd(),
      "node_modules/geist/dist/fonts/geist-sans/Geist-Bold.ttf",
    ),
  );
  const { name, title: role } = portfolio;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "#4CBB17",
        color: "#171E14",
        fontFamily: "Geist",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          padding: "62px 72px",
          fontSize: 46,
          letterSpacing: "-1.8px",
        }}
      >
        <Mark size={72} />
        <span style={{ marginLeft: 24 }}>{role}</span>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          flexGrow: 1,
          padding: "0 60px 52px",
          fontSize: Math.min(208, 1550 / name.length),
          letterSpacing: "-0.035em",
          lineHeight: 1,
        }}
      >
        {name}
      </div>
      {["#48872B", "#39542C", "#293325"].map((color) => (
        <div
          key={color}
          style={{
            display: "flex",
            height: 54,
            marginTop: -14,
            background: color,
            borderRadius: "22px 22px 0 0",
          }}
        />
      ))}
    </div>,
    { ...size, fonts: [{ name: "Geist", data: font, weight: 700 }] },
  );
}
