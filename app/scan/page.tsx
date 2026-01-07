"use client";

import { useState, useRef, useEffect } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ScanPage() {
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manualBarcode, setManualBarcode] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const codeReaderRef = useRef<BrowserMultiFormatReader | null>(null);
  const router = useRouter();

  const startScanning = async () => {
    try {
      setError(null);
      setIsScanning(true);

      const codeReader = new BrowserMultiFormatReader();
      codeReaderRef.current = codeReader;

      const videoInputDevices =
        await BrowserMultiFormatReader.listVideoInputDevices();

      if (videoInputDevices.length === 0) {
        throw new Error("No camera found");
      }

      // Prefer back camera on mobile
      const backCamera = videoInputDevices.find((device) =>
        device.label.toLowerCase().includes("back")
      );
      const selectedDevice = backCamera || videoInputDevices[0];

      await codeReader.decodeFromVideoDevice(
        selectedDevice.deviceId,
        videoRef.current!,
        (result, err) => {
          if (result) {
            const barcode = result.getText();
            console.log("Barcode detected:", barcode);
            stopScanning();
            router.push(`/results?barcode=${barcode}`);
          }
          if (err && !(err.name === "NotFoundException")) {
            console.error("Scan error:", err);
          }
        }
      );
    } catch (err) {
      console.error("Failed to start camera:", err);
      setError(
        "Failed to access camera. Please check permissions or enter barcode manually."
      );
      setIsScanning(false);
    }
  };

  const stopScanning = () => {
    if (codeReaderRef.current && videoRef.current) {
      // Stop all video tracks
      const stream = videoRef.current.srcObject as MediaStream;
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      videoRef.current.srcObject = null;
      codeReaderRef.current = null;
    }
    setIsScanning(false);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualBarcode.trim()) {
      router.push(`/results?barcode=${manualBarcode.trim()}`);
    }
  };

  useEffect(() => {
    return () => {
      stopScanning();
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="px-4 py-4 flex items-center gap-4">
          <Link href="/" className="text-emerald-600 text-xl">
            ←
          </Link>
          <h1 className="text-xl font-semibold">Scan Barcode</h1>
        </div>
      </header>

      <div className="px-4 py-6 max-w-lg mx-auto space-y-6">
        {/* Camera View */}
        {!isScanning ? (
          <div className="space-y-4">
            <button
              onClick={startScanning}
              className="w-full btn btn-primary shadow-lg"
            >
              📷 Start Camera
            </button>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">
                {error}
              </div>
            )}

            {/* Manual Entry */}
            <div className="mt-8">
              <h2 className="text-lg font-semibold mb-4 text-gray-700">
                Or enter barcode manually
              </h2>
              <form onSubmit={handleManualSubmit} className="space-y-3">
                <input
                  type="text"
                  value={manualBarcode}
                  onChange={(e) => setManualBarcode(e.target.value)}
                  placeholder="e.g., 5000159407236"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  pattern="[0-9]*"
                  inputMode="numeric"
                />
                <button
                  type="submit"
                  className="w-full btn btn-secondary"
                  disabled={!manualBarcode.trim()}
                >
                  Look Up
                </button>
              </form>
            </div>

            {/* Example barcodes */}
            <div className="mt-8 bg-blue-50 rounded-lg p-4 text-sm">
              <h3 className="font-semibold text-blue-900 mb-2">
                Try these examples:
              </h3>
              <ul className="space-y-1 text-blue-800">
                <li
                  className="cursor-pointer hover:underline"
                  onClick={() => setManualBarcode("3017620422003")}
                >
                  • 3017620422003 (Nutella)
                </li>
                <li
                  className="cursor-pointer hover:underline"
                  onClick={() => setManualBarcode("5000159407236")}
                >
                  • 5000159407236 (Walkers Crisps)
                </li>
                <li
                  className="cursor-pointer hover:underline"
                  onClick={() => setManualBarcode("8076809513838")}
                >
                  • 8076809513838 (Barilla Pasta)
                </li>
              </ul>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="camera-container bg-black rounded-lg overflow-hidden">
              <video
                ref={videoRef}
                className="w-full h-auto"
                style={{ maxHeight: "60vh" }}
              />
              <div className="camera-overlay">
                <div className="absolute inset-0 border-4 border-emerald-500 m-8 rounded-lg" />
              </div>
            </div>

            <p className="text-center text-gray-600">
              Point camera at barcode
            </p>

            <button
              onClick={stopScanning}
              className="w-full btn btn-secondary"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
