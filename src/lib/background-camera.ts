type PictureInPictureHost = Window & {
  documentPictureInPicture?: { requestWindow: (options: { width: number; height: number }) => Promise<Window> };
};

/** A visible, same-origin window supplies video frames and an unthrottled animation clock. */
export async function openBackgroundCamera(stream: MediaStream) {
  const host = window as PictureInPictureHost;
  const floating = host.documentPictureInPicture
    ? await host.documentPictureInPicture.requestWindow({ width: 360, height: 330 })
    : window.open("", "cognify-camera", "popup,width=360,height=330");
  if (!floating) throw new Error("Allow pop-ups for Cognify to open the floating camera.");
  try {
    const doc = floating.document;
    doc.title = "Cognify · Live camera";
    doc.body.replaceChildren();
    document.querySelectorAll('style, link[rel="stylesheet"]').forEach((node) => doc.head.append(node.cloneNode(true)));
    const style = doc.createElement("style");
    style.textContent = "body{margin:0;background:var(--background);color:var(--foreground);font-family:var(--font-sans);letter-spacing:0}video{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;transform:scaleX(-1)}p{margin:12px;font-size:14px;line-height:1.5}";
    doc.head.append(style);
    const video = doc.createElement("video");
    video.muted = true;
    video.autoplay = true;
    video.playsInline = true;
    video.srcObject = stream;
    const status = doc.createElement("p");
    status.setAttribute("aria-live", "polite");
    status.textContent = "Cognify · Camera starting";
    doc.body.append(video, status);
    await video.play();
    return { window: floating, video, status };
  } catch (error) {
    floating.close();
    throw error;
  }
}