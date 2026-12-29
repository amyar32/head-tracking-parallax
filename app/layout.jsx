import CameraOverlay from "../components/CameraOverlay";

export const metadata = { title: "Head Tracking Parallax" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <CameraOverlay>{children}</CameraOverlay>
      </body>
    </html>
  );
}

