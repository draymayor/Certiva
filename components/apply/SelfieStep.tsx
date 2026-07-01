"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import { createClient } from "@/lib/supabase/client";
import type { IrnFormData } from "@/components/apply/PersonalInfoStep";

type CaptureState = "instructions" | "camera" | "preview";

const TIPS = [
  "Face the camera directly",
  "Ensure good lighting, no shadows on face",
  "Remove sunglasses or hats",
  "Keep your face within the frame",
];

export function SelfieStep({
  formData,
  applicationId,
  userId,
  onChange,
  onNext,
  onBack,
  hideNav,
}: {
  formData: IrnFormData;
  applicationId: string;
  userId: string;
  onChange: (patch: Partial<IrnFormData>) => void;
  onNext?: () => void;
  onBack?: () => void;
  hideNav?: boolean;
}) {
  const [state, setState] = useState<CaptureState>(
    formData.selfie_path ? "preview" : "instructions"
  );
  const [cameraDenied, setCameraDenied] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  useEffect(() => {
    return () => stopStream();
  }, []);

  const openCamera = async () => {
    setCameraDenied(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      streamRef.current = stream;
      setState("camera");
      requestAnimationFrame(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      });
    } catch {
      setCameraDenied(true);
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);

    stopStream();
    onChange({ selfie_preview: dataUrl, selfie_path: null });
    setState("preview");
  };

  const retake = () => {
    onChange({ selfie_preview: null, selfie_path: null });
    openCamera();
  };

  const useThisPhoto = async () => {
    if (!formData.selfie_preview) return;

    setUploading(true);
    setError(null);

    try {
      const res = await fetch(formData.selfie_preview);
      const blob = await res.blob();

      const supabase = createClient();
      const filePath = `${userId}/${applicationId}/selfie.jpg`;

      const { error: uploadError } = await supabase.storage
        .from("selfies")
        .upload(filePath, blob, { contentType: "image/jpeg", upsert: true });

      if (uploadError) {
        setError("Upload failed. Please try again.");
        setUploading(false);
        return;
      }

      onChange({ selfie_path: filePath });
    } catch {
      setError("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="rounded-card border border-border bg-white p-6 sm:p-8">
      <h2 className="text-xl font-bold text-heading">Capture Your Selfie</h2>
      <p className="mt-1 text-sm text-[#64748B]">
        Take a clear photo of your face. This will be compared to your uploaded ID document to
        verify your identity.
      </p>

      {state === "instructions" && (
        <div className="mx-auto mt-8 max-w-[400px]">
          <div
            className="mx-auto mb-6 flex h-[240px] w-[200px] items-center justify-center rounded-full border-[3px] border-dashed border-border bg-section-alt"
          />

          <div className="mx-auto flex max-w-[320px] flex-col gap-2">
            {TIPS.map((tip) => (
              <div key={tip} className="flex gap-2 text-sm leading-[1.6] text-[#64748B]">
                <span className="font-bold text-primary">—</span>
                <span>{tip}</span>
              </div>
            ))}
          </div>

          {cameraDenied ? (
            <div className="mt-7 rounded-[12px] border-[1.5px] border-status-rejected bg-[#FEF2F2] p-5">
              <p className="text-[15px] font-bold text-status-rejected">Camera access denied</p>
              <p className="mt-1.5 text-[13px] text-status-rejected">
                To use selfie capture, please allow camera access in your browser settings and
                refresh the page.
              </p>
              <Link href="/contact" className="mt-2 inline-block text-[13px] font-medium text-status-rejected underline">
                Contact support →
              </Link>
            </div>
          ) : (
            <button
              type="button"
              onClick={openCamera}
              className="mt-7 h-[52px] w-full rounded-input bg-primary text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-primary-dark"
            >
              Open Camera
            </button>
          )}
        </div>
      )}

      {state === "camera" && (
        <div className="mx-auto mt-6 max-w-[400px]">
          <div className="relative">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="mx-auto block h-[250px] w-full rounded-[20px] object-cover sm:h-[300px]"
              style={{ transform: "scaleX(-1)" }}
            />
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 h-[200px] w-[160px] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ border: "3px solid rgba(59,91,219,0.6)" }}
            />
          </div>

          <button
            type="button"
            onClick={capturePhoto}
            className="mt-5 h-[52px] w-full rounded-input bg-primary text-[15px] font-bold text-white transition-colors duration-150 hover:bg-primary-dark"
          >
            Capture Photo
          </button>
          <p className="mt-2 text-center text-xs text-[#94A3B8]">
            Make sure your face is clearly visible before capturing
          </p>
        </div>
      )}

      {state === "preview" && formData.selfie_preview && (
        <div className="mx-auto mt-6 max-w-[400px]">
          <img
            src={formData.selfie_preview}
            alt="Captured selfie"
            className="mx-auto block w-full rounded-[20px]"
            style={{
              transform: "scaleX(-1)",
              border: formData.selfie_path ? "3px solid #10B981" : undefined,
            }}
          />

          {formData.selfie_path && (
            <p className="mt-3 text-center text-sm font-medium text-status-verified">
              ✓ Selfie captured and uploaded
            </p>
          )}

          {error && <p className="mt-2 text-center text-[13px] text-status-rejected">{error}</p>}

          {!formData.selfie_path && (
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={retake}
                className="flex-1 rounded-input border-[1.5px] border-border bg-white py-3 text-[15px] font-medium text-body transition-colors duration-150 hover:border-primary hover:text-primary"
              >
                Retake Photo
              </button>
              <button
                type="button"
                onClick={useThisPhoto}
                disabled={uploading}
                className="flex-1 rounded-input bg-primary py-3 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-primary-dark disabled:opacity-70"
              >
                {uploading ? "Uploading…" : "Use This Photo →"}
              </button>
            </div>
          )}
        </div>
      )}

      {!hideNav && (
        <div className="mt-8 flex items-center justify-between border-t border-[#F1F5F9] pt-6">
          <button
            type="button"
            onClick={() => {
              stopStream();
              onBack?.();
            }}
            className="rounded-input border-[1.5px] border-border px-6 py-3 text-[15px] font-medium text-[#64748B] transition-colors duration-150 hover:border-primary hover:text-primary"
          >
            ← Back
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={!formData.selfie_path}
            className={`rounded-input px-7 py-3 text-[15px] font-semibold transition-colors duration-150 ${
              formData.selfie_path
                ? "bg-primary text-white hover:bg-primary-dark"
                : "cursor-not-allowed bg-[#94A3B8] text-white"
            }`}
          >
            Continue →
          </button>
        </div>
      )}
    </div>
  );
}
