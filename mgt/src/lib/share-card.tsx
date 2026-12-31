import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";

type ShareEvent = { title: string; date: string };

// Only bundled assets are rendered here. Event cover URLs can point to arbitrary hosts.
export async function shareCard(event?: ShareEvent) {
  const [photo, icon] = await Promise.all([
    readFile(join(process.cwd(), "public/mumbai-meetup.png")),
    readFile(join(process.cwd(), "src/app/icon.png")),
  ]);
  const title = event?.title.trim().replace(/\s+/g, " ");
  // Keep all text and the icon inside the centre 630 px for square link thumbnails.
  const image = new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: "#101010", color: "white" }}>
      {/* Next's image response renderer reads embedded PNGs directly. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={"data:image/png;base64," + photo.toString("base64")} alt="" width={1200} height={630} style={{ position: "absolute", objectFit: "cover" }}/>
      <div style={{ position: "absolute", inset: 0, width: "100%", height: "100%", backgroundImage: "linear-gradient(90deg, rgba(7,6,6,0.28) 0%, rgba(10,8,8,0.72) 43%, rgba(10,8,8,0.72) 58%, rgba(12,9,8,0.32) 100%)" }}/>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center", marginLeft: 310, width: 580 }}>
        <div style={{ display: "flex", alignItems: "center", flexDirection: "column", marginBottom: 24 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={"data:image/png;base64," + icon.toString("base64")} alt="MGT" width={130} height={130}/>
          {event && <div style={{ marginTop: 14, fontSize: 26, fontWeight: 700 }}>Mumbai Get Together</div>}
        </div>
        {title ? <div style={{ display: "flex", fontSize: title.length > 40 ? 45 : 60, lineHeight: 1.1, fontWeight: 700, letterSpacing: -2, wordBreak: "break-word" }}>
          {title.length > 62 ? title.slice(0, 59) + "…" : title}
        </div> : <div style={{ display: "flex", flexDirection: "column", alignItems: "center", fontSize: 90, fontWeight: 700, lineHeight: 1.06, letterSpacing: -4 }}>
          <span>Mumbai</span><span style={{ color: "#ff912d" }}>Get Together</span>
        </div>}
        <div style={{ marginTop: 30, fontSize: 29, color: event ? "#ffab59" : "#ffead7" }}>
          {event?.date ?? "Meet new people. Make plans."}
        </div>
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
  return new Uint8Array(await sharp(await image.arrayBuffer()).jpeg({ quality: 88 }).toBuffer());
}
