export async function sampleImage(): Promise<File> {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 1000;
  const c = canvas.getContext("2d")!;
  const sky = c.createLinearGradient(0, 0, 0, 1000);
  sky.addColorStop(0, "#b8d9ec");
  sky.addColorStop(1, "#f5e9d4");
  c.fillStyle = sky;
  c.fillRect(0, 0, 1600, 1000);
  c.fillStyle = "#fff2cb";
  c.beginPath();
  c.arc(1250, 200, 105, 0, Math.PI * 2);
  c.fill();
  for (const [color, points] of [
    ["#a1b7bc", [0, 700, 420, 160, 800, 700, 1100, 250, 1600, 700]],
    ["#486c6d", [0, 800, 250, 370, 650, 800, 1000, 400, 1600, 800]],
  ] as const) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2)
      c.lineTo(points[i], points[i + 1]);
    c.lineTo(1600, 1000);
    c.lineTo(0, 1000);
    c.fill();
  }
  c.fillStyle = "#8ab6b6";
  c.fillRect(0, 750, 1600, 250);
  c.fillStyle = "#d4e4d9";
  for (let i = 0; i < 10; i++) c.fillRect(150 + i * 120, 800 + i * 14, 90, 2);
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("Couldn’t create the sample.")),
      "image/png",
    ),
  );
  return new File([blob], "alpine-escape.png", { type: "image/png" });
}
