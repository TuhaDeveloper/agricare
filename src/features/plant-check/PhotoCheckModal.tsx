"use client";

import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Camera,
  Check,
  CheckCircle2,
  HelpCircle,
  ImagePlus,
  Loader2,
  RefreshCw,
  ShoppingBag,
  Tag,
  X,
} from "lucide-react";
import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { useCart } from "@/features/cart/CartProvider";
import { trackEvent } from "@/lib/analytics";
import { formatBdtPrice, toBengaliNumber } from "@/lib/format";
import type { PlantAnalysisResult, RecommendedProductItem } from "@/types/content";

async function compressImageIfNeeded(file: File): Promise<File> {
  if (file.size <= 450 * 1024 || typeof document === "undefined") {
    return file;
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1280;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          resolve(
            new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), {
              type: "image/jpeg",
            })
          );
        },
        "image/jpeg",
        0.82
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

interface PhotoCheckModalProps {
  open: boolean;
  onClose: () => void;
  returnFocusRef: React.RefObject<HTMLButtonElement | null>;
}

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

/**
 * End-to-end plant photo scan dialog: capture/upload -> structured result -> add products -> guides -> expert/medicine request.
 */
export function PhotoCheckModal({
  open,
  onClose,
  returnFocusRef,
}: PhotoCheckModalProps) {
  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const { addItem, totalCount } = useCart();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [plantName, setPlantName] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [duration, setDuration] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<PlantAnalysisResult | null>(null);
  const [addedProductIds, setAddedProductIds] = useState<Record<string, boolean>>({});

  // Consent-based Medicine / Support request state
  const [showSupportForm, setShowSupportForm] = useState(false);
  const [supportName, setSupportName] = useState("");
  const [supportPhone, setSupportPhone] = useState("");
  const [requestedProduct, setRequestedProduct] = useState("");
  const [supportMessage, setSupportMessage] = useState("");
  const [consentGiven, setConsentGiven] = useState(false);
  const [supportSending, setSupportSending] = useState(false);
  const [supportFeedback, setSupportFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    const returnTarget = returnFocusRef.current;
    const timer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 20);

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
      returnTarget?.focus();
    };
  }, [open, onClose, returnFocusRef]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function resetSelection() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setPlantName("");
    setSymptoms("");
    setDuration("");
    setErrorMessage(null);
    setAnalysisResult(null);
    setAddedProductIds({});
    setShowSupportForm(false);
    setSupportFeedback(null);
    if (cameraInputRef.current) cameraInputRef.current.value = "";
    if (galleryInputRef.current) galleryInputRef.current.value = "";
  }

  function processFile(file: File) {
    if (!file.type.startsWith("image/")) {
      setErrorMessage("অনুগ্রহ করে একটি সঠিক ছবি (JPG, PNG বা WebP) নির্বাচন করুন।");
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setErrorMessage("ছবির আকার ১০ মেগাবাইটের কম হতে হবে।");
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setErrorMessage(null);
    setAnalysisResult(null);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    processFile(file);
  }

  async function handleAnalyze() {
    if (!selectedFile) return;

    setIsSubmitting(true);
    setErrorMessage(null);
    setAnalysisResult(null);

    try {
      const uploadFile = await compressImageIfNeeded(selectedFile);
      const formData = new FormData();
      formData.append("image", uploadFile);
      if (plantName.trim()) formData.append("plantName", plantName.trim());
      if (symptoms.trim()) formData.append("symptoms", symptoms.trim());
      if (duration.trim()) formData.append("duration", duration.trim());

      const response = await fetch("/api/plant-check", {
        method: "POST",
        body: formData,
      });

      const data = (await response.json()) as PlantAnalysisResult;
      if (!response.ok) {
        throw new Error(data.message || "সার্ভার থেকে উত্তর পাওয়া যায়নি।");
      }

      setAnalysisResult(data);
      trackEvent("plant_scan_completed", { mode: data.mode });
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "ছবি পাঠানো যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।"
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleAddRecommendedProduct(prod: RecommendedProductItem) {
    addItem({
      id: prod.id,
      slug: prod.slug,
      sku: prod.id,
      brand: "চাষঘর",
      name: prod.name,
      categorySlug: "care-kits",
      cropTypes: ["ছাদবাগান"],
      priceBdt: prod.priceBdt,
      stockCount: 10,
      rating: 4.8,
      reviewCount: 10,
      imageUrl: prod.imageUrl,
      imageAlt: prod.name,
      galleryImages: [{ url: prod.imageUrl, alt: prod.name }],
      shortDescription: prod.name,
      details: [],
      unitLabel: "প্রতিটি",
    });

    setAddedProductIds((prev) => ({ ...prev, [prod.id]: true }));
    window.setTimeout(() => {
      setAddedProductIds((prev) => ({ ...prev, [prod.id]: false }));
    }, 1500);
  }

  async function handleSupportSubmit(e: FormEvent) {
    e.preventDefault();
    if (!consentGiven) {
      setSupportFeedback("অনুগ্রহ করে যোগাযোগের সম্মতি বক্সে টিক দিন।");
      return;
    }

    setSupportSending(true);
    setSupportFeedback(null);
    try {
      const res = await fetch("/api/support-leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: supportName,
          phone: supportPhone,
          requestedProduct: requestedProduct || null,
          message:
            supportMessage ||
            `পাতার স্ক্যান (${analysisResult?.tags?.join(", ") ?? "সমস্যা"}) বিষয়ে সহায়তা প্রয়োজন।`,
          consentGiven: true,
        }),
      });
      const json = (await res.json()) as { message?: string };
      setSupportFeedback(
        json.message ?? "আপনার অনুরোধটি গ্রহণ করা হয়েছে।"
      );
      if (res.ok) {
        setSupportName("");
        setSupportPhone("");
        setRequestedProduct("");
        setSupportMessage("");
      }
    } finally {
      setSupportSending(false);
    }
  }

  function handleCancel() {
    resetSelection();
    onClose();
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 p-0 backdrop-blur-[3px] sm:items-center sm:p-4"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-border bg-surface shadow-2xl sm:rounded-2xl"
      >
        {/* Polished Header */}
        <div className="flex items-center justify-between gap-3 border-b border-border/80 bg-[#FAF8F3] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EAF4ED] text-primary"
              aria-hidden="true"
            >
              <Camera className="h-5 w-5" />
            </span>
            <div>
              <h2 id={titleId} className="text-base font-extrabold text-foreground sm:text-lg">
                {analysisResult ? "AI গাছের সমস্যা বিশ্লেষণ" : "গাছের রোগ নির্ণয়"}
              </h2>
              <p className="text-[11px] text-foreground-muted sm:text-xs">
                {analysisResult
                  ? "সম্ভাব্য কারণ, করণীয় ও প্রয়োজনীয় পণ্য"
                  : "আক্রান্ত পাতার ছবি দিয়ে তাৎক্ষণিক সমাধান জানুন"}
              </p>
            </div>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="ডায়ালগ বন্ধ করুন"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground-muted transition-colors hover:bg-surface-muted hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6">

        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="sr-only"
          aria-label="ক্যামেরা দিয়ে ছবি তুলুন"
        />
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="sr-only"
          aria-label="গ্যালারি থেকে ছবি নির্বাচন করুন"
        />

        {!previewUrl ? (
          <div className="space-y-4">
            {/* Visual Dashed Dropzone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const dropped = e.dataTransfer.files?.[0];
                if (dropped) processFile(dropped);
              }}
              className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-7 text-center transition-colors sm:py-8 ${
                isDragging
                  ? "border-primary bg-[#EAF4ED]/60"
                  : "border-primary/25 bg-[#FBF9F4] hover:border-primary/45"
              }`}
            >
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF4ED] text-primary shadow-2xs">
                <ImagePlus className="h-7 w-7" aria-hidden="true" />
              </span>

              <h3 className="mt-3.5 text-base font-bold text-foreground">
                পাতার স্পষ্ট ছবি আপলোড করুন
              </h3>
              <p className="mt-1 text-xs text-foreground-muted">
                ছবি ড্র্যাগ করে ছাড়ুন অথবা নিচের বাটন ব্যবহার করুন (সর্বোচ্চ ১০MB)
              </p>

              <div className="mt-5 flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-on-primary shadow-xs transition-all hover:bg-primary-hover active:scale-95"
                >
                  <Camera className="h-4.5 w-4.5" aria-hidden="true" />
                  <span>ক্যামেরা খুলুন</span>
                </button>
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-border bg-surface px-5 text-sm font-bold text-foreground transition-all hover:border-primary/45 hover:text-primary active:scale-95"
                >
                  <ImagePlus className="h-4.5 w-4.5" aria-hidden="true" />
                  <span>গ্যালারি থেকে নিন</span>
                </button>
              </div>
            </div>

            {/* 3-Step Mini Guide Strip */}
            <div className="grid grid-cols-3 gap-2 rounded-xl border border-[#EDE3CE] bg-[#FBF7EE] p-3 text-center text-[11px] font-semibold text-foreground/85 sm:text-xs">
              <div className="space-y-0.5">
                <p className="font-extrabold text-[#B88424]">১. ছবি তুলুন</p>
                <p className="text-[10px] font-medium text-foreground-muted sm:text-[11px]">
                  দিনের আলোয়
                </p>
              </div>
              <div className="space-y-0.5 border-x border-[#EDE3CE]">
                <p className="font-extrabold text-[#B88424]">২. AI বিশ্লেষণ</p>
                <p className="text-[10px] font-medium text-foreground-muted sm:text-[11px]">
                  কয়েক সেকেন্ডে
                </p>
              </div>
              <div className="space-y-0.5">
                <p className="font-extrabold text-[#B88424]">৩. সমাধান জানুন</p>
                <p className="text-[10px] font-medium text-foreground-muted sm:text-[11px]">
                  সঠিক যত্ন ও পণ্য
                </p>
              </div>
            </div>
          </div>
        ) : !analysisResult ? (
          /* Step 2: Preview + Optional Context */
          <div className="space-y-4">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-border bg-surface-muted">
              {/* Native blob preview URL */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="নির্বাচিত পাতার ছবির প্রিভিউ"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="plant-name-input"
                  className="mb-1 block text-xs font-medium text-foreground-muted"
                >
                  গাছের নাম (ঐচ্ছিক)
                </label>
                <input
                  id="plant-name-input"
                  type="text"
                  value={plantName}
                  onChange={(e) => setPlantName(e.target.value)}
                  placeholder="মরিচ, টমেটো..."
                  className="min-h-9 w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground placeholder:text-foreground-muted"
                />
              </div>
              <div>
                <label
                  htmlFor="symptoms-input"
                  className="mb-1 block text-xs font-medium text-foreground-muted"
                >
                  লক্ষণ (ঐচ্ছিক)
                </label>
                <input
                  id="symptoms-input"
                  type="text"
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder="হলুদ দাগ..."
                  className="min-h-9 w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground placeholder:text-foreground-muted"
                />
              </div>
              <div>
                <label
                  htmlFor="duration-input"
                  className="mb-1 block text-xs font-medium text-foreground-muted"
                >
                  কতদিন ধরে (ঐচ্ছিক)
                </label>
                <input
                  id="duration-input"
                  type="text"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="যেমন: ৩ দিন"
                  className="min-h-9 w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground placeholder:text-foreground-muted"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant="primary"
                onClick={handleAnalyze}
                disabled={isSubmitting}
                className="flex-1 rounded-full"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>পরীক্ষা করা হচ্ছে...</span>
                  </>
                ) : (
                  <span>ফলাফল দেখুন</span>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => galleryInputRef.current?.click()}
                disabled={isSubmitting}
                className="rounded-full"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>বদলান</span>
              </Button>
              <Button
                variant="ghost"
                onClick={handleCancel}
                disabled={isSubmitting}
              >
                বাতিল
              </Button>
            </div>
          </div>
        ) : (
          /* Step 3: Actionable Result + Suggested Products + Guides + Support Flow */
          <div className="space-y-5">
            {/* Summary Header with small preview */}
            <div className="flex items-start gap-3.5 rounded-xl border border-border bg-surface-muted/70 p-3.5">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="পরীক্ষিত পাতা"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center gap-1.5 text-sm font-bold text-primary">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{analysisResult.message}</span>
                </div>
                {analysisResult.tags && analysisResult.tags.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {analysisResult.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-0.5 text-xs font-semibold text-foreground"
                      >
                        <Tag className="h-3 w-3 text-primary" aria-hidden="true" />
                        <span>{tag}</span>
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>

            {/* Diagnosis Details */}
            <div className="space-y-3 rounded-xl border border-border bg-background p-4 text-sm">
              {analysisResult.plantIdentification ? (
                <div>
                  <p className="font-bold text-foreground">সম্ভাব্য গাছ</p>
                  <p className="mt-0.5 text-foreground-muted">
                    {analysisResult.plantIdentification}
                  </p>
                </div>
              ) : null}

              {analysisResult.observedSymptoms ? (
                <div>
                  <p className="font-bold text-foreground">দৃশ্যমান লক্ষণ</p>
                  <p className="mt-0.5 text-foreground-muted">
                    {analysisResult.observedSymptoms}
                  </p>
                </div>
              ) : null}

              {analysisResult.possibleCauses &&
              analysisResult.possibleCauses.length > 0 ? (
                <div>
                  <p className="font-bold text-foreground">সম্ভাব্য কারণ</p>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-foreground-muted">
                    {analysisResult.possibleCauses.map((cause) => (
                      <li key={cause}>{cause}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {analysisResult.alternativeCauses &&
              analysisResult.alternativeCauses.length > 0 ? (
                <div>
                  <p className="font-bold text-foreground">সম্ভাব্য বিকল্প কারণ</p>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-foreground-muted">
                    {analysisResult.alternativeCauses.map((alt) => (
                      <li key={alt}>{alt}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {analysisResult.additionalInfoNeeded &&
              analysisResult.additionalInfoNeeded.length > 0 ? (
                <div>
                  <p className="font-bold text-foreground">নিশ্চিত হতে আরও যে তথ্য সহায়ক</p>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-foreground-muted">
                    {analysisResult.additionalInfoNeeded.map((info) => (
                      <li key={info}>{info}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {analysisResult.actionSteps && analysisResult.actionSteps.length > 0 ? (
                <div>
                  <p className="font-bold text-foreground">প্রাথমিক করণীয়</p>
                  <ol className="mt-1 list-decimal space-y-1 pl-4 text-foreground-muted">
                    {analysisResult.actionSteps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </div>
              ) : null}

              {analysisResult.uncertaintyNote ? (
                <p className="border-t border-border pt-2 text-xs text-foreground-muted">
                  * {analysisResult.uncertaintyNote}
                </p>
              ) : null}

              <p className="rounded-lg border border-border bg-surface px-3 py-2 text-[11px] leading-relaxed text-foreground-muted">
                এই বিশ্লেষণ AI-এর মাধ্যমে তৈরি এবং এতে ভুল থাকতে পারে। গুরুতর সমস্যা বা রাসায়নিক ব্যবহারের আগে একজন যোগ্য কৃষিবিদের পরামর্শ নিন।
              </p>
            </div>

            {/* Recommended Products with Direct Add to Cart */}
            {analysisResult.recommendedProducts &&
            analysisResult.recommendedProducts.length > 0 ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                    <ShoppingBag className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span>প্রয়োজনীয় যত্নের পণ্য</span>
                  </h3>
                  {totalCount > 0 ? (
                    <Link
                      href="/cart"
                      onClick={onClose}
                      className="text-xs font-bold text-primary hover:underline"
                    >
                      কার্ট দেখুন ({toBengaliNumber(totalCount)}) →
                    </Link>
                  ) : null}
                </div>

                <div className="space-y-2">
                  {analysisResult.recommendedProducts.map((prod) => {
                    const isAdded = Boolean(addedProductIds[prod.id]);
                    return (
                      <div
                        key={prod.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface p-2.5"
                      >
                        <Link
                          href={`/shop/${prod.slug}`}
                          onClick={onClose}
                          className="flex min-w-0 flex-1 items-center gap-3"
                        >
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
                            <Image
                              src={prod.imageUrl}
                              alt={prod.name}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-foreground hover:text-primary">
                              {prod.name}
                            </p>
                            <p className="text-xs font-bold text-primary">
                              {formatBdtPrice(prod.priceBdt)}
                            </p>
                          </div>
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleAddRecommendedProduct(prod)}
                          className={`inline-flex h-9 shrink-0 items-center gap-1 rounded-full px-3.5 text-xs font-semibold transition-colors ${
                            isAdded
                              ? "bg-primary text-on-primary"
                              : "border border-primary text-primary hover:bg-primary hover:text-on-primary"
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>যুক্ত</span>
                            </>
                          ) : (
                            <span>কার্টে যোগ</span>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* Recommended Guides */}
            {analysisResult.recommendedGuides &&
            analysisResult.recommendedGuides.length > 0 ? (
              <div className="space-y-2">
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                  <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>সংশ্লিষ্ট কৃষি গাইড</span>
                </h3>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {analysisResult.recommendedGuides.map((g) => (
                    <Link
                      key={g.slug}
                      href={`/guides/${g.slug}`}
                      onClick={onClose}
                      className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                    >
                      <span className="truncate">{g.title}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Medicine / Expert Support Handoff */}
            <div className="rounded-xl border border-border bg-surface-muted/40 p-3.5">
              <button
                type="button"
                onClick={() => setShowSupportForm((v) => !v)}
                className="flex w-full items-center justify-between text-left text-xs font-bold text-foreground sm:text-sm"
              >
                <span className="flex items-center gap-1.5">
                  <HelpCircle className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>সঠিক পণ্য খুঁজছেন বা সহায়তা প্রয়োজন?</span>
                </span>
                <span className="text-primary">{showSupportForm ? "বন্ধ" : "জানান"}</span>
              </button>

              {showSupportForm ? (
                <form onSubmit={handleSupportSubmit} className="mt-3 space-y-2.5 border-t border-border pt-3">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      required
                      value={supportName}
                      onChange={(e) => setSupportName(e.target.value)}
                      placeholder="আপনার নাম *"
                      className="h-9 rounded-lg border border-border bg-surface px-3 text-xs"
                    />
                    <input
                      required
                      value={supportPhone}
                      onChange={(e) => setSupportPhone(e.target.value)}
                      placeholder="মোবাইল (017XXXXXXXX) *"
                      className="h-9 rounded-lg border border-border bg-surface px-3 text-xs"
                    />
                  </div>
                  <input
                    value={requestedProduct}
                    onChange={(e) => setRequestedProduct(e.target.value)}
                    placeholder="কোন ওষুধ বা পণ্য খুঁজছেন? (ঐচ্ছিক)"
                    className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs"
                  />
                  <textarea
                    rows={2}
                    value={supportMessage}
                    onChange={(e) => setSupportMessage(e.target.value)}
                    placeholder="আপনার গাছের সমস্যা সম্পর্কে লিখুন..."
                    className="w-full rounded-lg border border-border bg-surface p-2.5 text-xs"
                  />
                  <label className="flex cursor-pointer items-start gap-2 text-xs text-foreground-muted">
                    <input
                      type="checkbox"
                      checked={consentGiven}
                      onChange={(e) => setConsentGiven(e.target.checked)}
                      className="mt-0.5 h-3.5 w-3.5 accent-primary"
                    />
                    <span>সহায়তার জন্য আমার ফোন নম্বর ও সমস্যার তথ্য ব্যবহারে সম্মতি দিচ্ছি।</span>
                  </label>
                  {supportFeedback ? (
                    <p className="text-xs font-semibold text-primary">{supportFeedback}</p>
                  ) : null}
                  <Button type="submit" variant="primary" size="sm" disabled={supportSending}>
                    {supportSending ? "পাঠানো হচ্ছে..." : "অনুরোধ পাঠান"}
                  </Button>
                </form>
              ) : null}
            </div>

            {/* Bottom Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
              <Button variant="outline" size="sm" onClick={resetSelection} className="rounded-full">
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>অন্য পাতা পরীক্ষা করুন</span>
              </Button>
              {totalCount > 0 ? (
                <Link
                  href="/checkout"
                  onClick={onClose}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-bold text-on-primary hover:bg-primary-hover"
                >
                  <span>চেকআউট করুন</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              ) : (
                <Button variant="ghost" size="sm" onClick={handleCancel}>
                  বন্ধ করুন
                </Button>
              )}
            </div>
          </div>
        )}

        {errorMessage ? (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/5 p-3 text-sm text-danger"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        ) : null}
        </div>
      </div>
    </div>
  );
}
