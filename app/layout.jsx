import CameraOverlay from "../components/CameraOverlay";

export const metadata = { title: "Face Parallax — Bala-Bala, Ronaldo & Flowerhorn" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <CameraOverlay>{children}</CameraOverlay>
      </body>
    </html>
  );
}

