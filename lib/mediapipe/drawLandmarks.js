// Mengubah koordinat titik wajah dari MediaPipe ke piksel lalu menggambarnya di canvas.

export function drawLandmarks(video, canvas, landmarks) {
  const { videoWidth: width, videoHeight: height } = video;
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#00ffbf";
  const radius = Math.max(1.2, width / 500);
  ctx.beginPath();
  for (const { x, y } of landmarks) {
    ctx.moveTo(x * width + radius, y * height);
    ctx.arc(x * width, y * height, radius, 0, 2 * Math.PI);
  }
  ctx.fill();
}
