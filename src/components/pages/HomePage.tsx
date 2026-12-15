import React, { useEffect, useRef, useState } from 'react';
import { ActiveTab, ImpactMetrics, WasteAnalysisResult } from '../../types';
import { aiService } from '../../services/AIService';
import { optimizeImageForAI } from '../../lib/imageOptimizer';
import {
  BotanicalBranchSmall,
  BotanicalLeafSingle,
  BotanicalSprig,
  WasteCategoryIllustration,
  WasteCategoryVisualKey,
} from '../WasteCategoryIllustrations';
import { CameraCaptureModal } from '../CameraCaptureModal';
import heroAvif1280 from '../../assets/images/hero_forest_uhd_1280.avif';
import heroAvif1920 from '../../assets/images/hero_forest_uhd_1920.avif';
import heroAvif2560 from '../../assets/images/hero_forest_uhd_2560.avif';
import heroAvif3840 from '../../assets/images/hero_forest_uhd_3840.avif';
import heroWebp1280 from '../../assets/images/hero_forest_uhd_1280.webp';
import heroWebp1920 from '../../assets/images/hero_forest_uhd_1920.webp';
import heroWebp2560 from '../../assets/images/hero_forest_uhd_2560.webp';
import heroWebp3840 from '../../assets/images/hero_forest_uhd_3840.webp';
import heroJpg1280 from '../../assets/images/hero_forest_uhd_1280.jpg';
import heroJpg1920 from '../../assets/images/hero_forest_uhd_1920.jpg';
import heroJpg2560 from '../../assets/images/hero_forest_uhd_2560.jpg';
import heroJpg3840 from '../../assets/images/hero_forest_uhd_3840.jpg';
import materialsStillLifeImg from '../../assets/images/eco_botanical_materials_1797169029310.jpg';
import sortingStudioImg from '../../assets/images/eco_sorting_studio_1797169028975.jpg';
import mountainValleyImg from '../../assets/images/eco_mountain_valley_1797169029482.jpg';
import botanicalStudyImg from '../../assets/images/eco_botanical_study_1797169031769.jpg';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Camera,
  ChevronRight,
  Leaf,
  Loader2,
  MapPin,
  MessageSquare,
  Upload,
  X,
} from 'lucide-react';

interface HomePageProps {
  setActiveTab: (tab: ActiveTab) => void;
  onStartScan: () => void;
  onAnalysisComplete: (result: WasteAnalysisResult) => void;
  recentScans: WasteAnalysisResult[];
  metrics: ImpactMetrics;
  onSelectScan: (item: WasteAnalysisResult) => void;
}

const HERO_AVIF_SRCSET = `${heroAvif1280} 1280w, ${heroAvif1920} 1920w, ${heroAvif2560} 2560w, ${heroAvif3840} 3840w`;
const HERO_WEBP_SRCSET = `${heroWebp1280} 1280w, ${heroWebp1920} 1920w, ${heroWebp2560} 2560w, ${heroWebp3840} 3840w`;
const HERO_JPG_SRCSET = `${heroJpg1280} 1280w, ${heroJpg1920} 1920w, ${heroJpg2560} 2560w, ${heroJpg3840} 3840w`;

interface WasteCategoryCardItem {
  key: WasteCategoryVisualKey;
  title: string;
  stream: string;
  summary: string;
}

const WASTE_CATEGORIES: WasteCategoryCardItem[] = [
  {
    key: 'plastic',
    title: 'Plastic',
    stream: 'Recyclable · Resin #1–#2',
    summary: 'Clean PET bottles, HDPE jugs, and rinsed rigid household containers.',
  },
  {
    key: 'paper',
    title: 'Paper',
    stream: 'Recyclable · Dry Fiber',
    summary: 'Office sheets, newspapers, envelopes, and clean unsoiled mail.',
  },
  {
    key: 'cardboard',
    title: 'Cardboard',
    stream: 'Recyclable · Flattened',
    summary: 'Corrugated shipping boxes, dry cereal cartons, and kraft sleeves.',
  },
  {
    key: 'glass',
    title: 'Glass',
    stream: 'Recyclable · Infinite Loop',
    summary: 'Empty beverage bottles and food jars rinsed free of residue.',
  },
  {
    key: 'metal',
    title: 'Metal',
    stream: 'Recyclable · High Recovery',
    summary: 'Aluminum cans, tin food containers, and clean bunched foil.',
  },
  {
    key: 'organic',
    title: 'Organic',
    stream: 'Compost · Green Bin',
    summary: 'Fruit peels, vegetable scraps, coffee grounds, and yard trimmings.',
  },
  {
    key: 'ewaste',
    title: 'E-waste',
    stream: 'Certified Drop-off',
    summary: 'Chargers, cables, phones, small appliances, and circuit boards.',
  },
  {
    key: 'hazardous',
    title: 'Hazardous',
    stream: 'Specialized Facility',
    summary: 'Batteries, paints, solvents, fluorescent bulbs, and household chemicals.',
  },
  {
    key: 'other',
    title: 'Other',
    stream: 'Context-Dependent',
    summary: 'Multi-layer pouches, contaminated packaging, and non-recyclable items.',
  },
];

const formatScanDate = (timestamp?: string) => {
  if (!timestamp) return 'Recent';
  const parsed = new Date(timestamp);
  if (Number.isNaN(parsed.getTime())) return timestamp;
  return parsed.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
};

export const HomePage: React.FC<HomePageProps> = ({
  setActiveTab,
  onStartScan,
  onAnalysisComplete,
  recentScans,
  metrics,
  onSelectScan,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [previewMimeType, setPreviewMimeType] = useState<string>('image/jpeg');
  const [itemHint, setItemHint] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [captureSource, setCaptureSource] = useState<'camera' | 'upload' | null>(
    null
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const heroImageRef = useRef<HTMLImageElement>(null);
  const heroParallaxRafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (heroParallaxRafRef.current !== null) {
        cancelAnimationFrame(heroParallaxRafRef.current);
      }
    };
  }, []);

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handleHeroPointerEnter = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse' || prefersReducedMotion()) return;
    const img = heroImageRef.current;
    if (!img) return;
    img.style.transition = 'transform 700ms cubic-bezier(0.22, 1, 0.36, 1)';
    img.style.transform = 'translate3d(0px, 0px, 0) scale(1.048)';
  };

  const handleHeroPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse' || prefersReducedMotion()) return;
    const container = event.currentTarget;
    const img = heroImageRef.current;
    if (!img) return;

    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = Math.max(-0.5, Math.min(0.5, (event.clientX - rect.left) / rect.width - 0.5));
    const ny = Math.max(-0.5, Math.min(0.5, (event.clientY - rect.top) / rect.height - 0.5));

    // Shift wallpaper subtly in opposite direction of cursor (max ±9px X, ±6px Y)
    const offsetX = -nx * 18;
    const offsetY = -ny * 12;

    if (heroParallaxRafRef.current !== null) {
      cancelAnimationFrame(heroParallaxRafRef.current);
    }

    heroParallaxRafRef.current = requestAnimationFrame(() => {
      if (!heroImageRef.current) return;
      heroImageRef.current.style.transition =
        'transform 550ms cubic-bezier(0.22, 1, 0.36, 1)';
      heroImageRef.current.style.transform = `translate3d(${offsetX.toFixed(2)}px, ${offsetY.toFixed(2)}px, 0) scale(1.048)`;
      heroParallaxRafRef.current = null;
    });
  };

  const handleHeroPointerLeave = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return;
    if (heroParallaxRafRef.current !== null) {
      cancelAnimationFrame(heroParallaxRafRef.current);
      heroParallaxRafRef.current = null;
    }
    const img = heroImageRef.current;
    if (!img) return;
    img.style.transition = 'transform 750ms cubic-bezier(0.22, 1, 0.36, 1)';
    img.style.transform = 'translate3d(0px, 0px, 0) scale(1)';
  };

  const latestScans = recentScans.slice(0, 3);
  const totalClassified = Math.max(metrics.itemsScanned, 1);

  const breakdownRows = [
    {
      label: 'Recyclables',
      count: metrics.categoryBreakdown.recyclable,
      barColor: 'bg-[#30483B]',
    },
    {
      label: 'Organic & Compost',
      count: metrics.categoryBreakdown.organic,
      barColor: 'bg-[#526B50]',
    },
    {
      label: 'E-Waste & Hazardous',
      count:
        metrics.categoryBreakdown.ewaste + metrics.categoryBreakdown.hazardous,
      barColor: 'bg-[#91A779]',
    },
  ];

  const prepareImageFile = async (file: File) => {
    setScanError(null);
    if (!file || file.size <= 0) {
      setScanError('The selected file appears empty. Please choose a valid image.');
      return;
    }

    const isImage =
      file.type.toLowerCase().startsWith('image/') ||
      /\.(jpe?g|png|webp|heic|heif|bmp|gif)$/i.test(file.name);

    if (!isImage) {
      setScanError('Please select a valid image file (JPG, PNG, or WEBP).');
      return;
    }

    try {
      const optimized = await optimizeImageForAI(file, 1024, 0.85);
      setPreviewDataUrl(optimized.dataUrl);
      setPreviewMimeType(optimized.mimeType);
      setSelectedFileName(file.name);
    } catch {
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : null;
        if (!result) {
          setScanError('Unable to read image data. Please try another photo.');
          return;
        }
        setPreviewDataUrl(result);
        setPreviewMimeType(file.type || 'image/jpeg');
        setSelectedFileName(file.name);
      };
      reader.onerror = () => {
        setScanError('Unable to read image data. Please try another photo.');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) {
      setCaptureSource('upload');
      prepareImageFile(file);
    }
  };

  const handleCameraInputChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) {
      setCaptureSource('camera');
      prepareImageFile(file);
    }
  };

  const handleOpenCamera = () => {
    setScanError(null);
    setCameraModalOpen(true);
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      setCaptureSource('upload');
      prepareImageFile(file);
    }
  };

  const handleAnalyzeSelectedImage = async () => {
    if (!previewDataUrl) {
      setScanError('Please upload or capture an image before analyzing.');
      return;
    }

    setScanError(null);
    setIsAnalyzing(true);
    try {
      const response = await aiService.analyzeWaste(
        previewDataUrl,
        previewMimeType,
        itemHint.trim() || undefined,
        undefined,
        { inputType: 'image' }
      );
      onAnalysisComplete(response.result);
    } catch (err: any) {
      setScanError(
        err?.message ||
          'EcoSort AI could not analyze this image right now. Please try again.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const clearSelectedImage = () => {
    setPreviewDataUrl(null);
    setSelectedFileName(null);
    setCaptureSource(null);
    setScanError(null);
  };

  return (
    <div className="w-full overflow-x-hidden">
      {/* ─────────────────────────────────────────────────────────────────
          HERO SECTION — Full-Viewport (100vw × 100svh) Immersive Forest Wallpaper
         ───────────────────────────────────────────────────────────────── */}
      <section
        onPointerEnter={handleHeroPointerEnter}
        onPointerMove={handleHeroPointerMove}
        onPointerLeave={handleHeroPointerLeave}
        className="relative w-full min-h-[100svh] overflow-hidden bg-[#F4F3EA] dark:bg-[#1D241F] flex items-center"
      >
        {/* FULL-SCREEN BACKGROUND WALLPAPER LAYER (Edge-to-Edge Behind Nav, Heading & CTA) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >
          <picture className="block w-full h-full">
            <source type="image/avif" srcSet={HERO_AVIF_SRCSET} sizes="100vw" />
            <source type="image/webp" srcSet={HERO_WEBP_SRCSET} sizes="100vw" />
            <img
              ref={heroImageRef}
              src={heroJpg2560}
              srcSet={HERO_JPG_SRCSET}
              sizes="100vw"
              width={3840}
              height={2160}
              alt=""
              loading="eager"
              decoding="async"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center will-change-transform brightness-[0.96] contrast-[1.02]"
            />
          </picture>

          {/* Subtle warm cream atmospheric readability overlay — keeps forest & fog rich and prominent */}
          <div className="hero-wallpaper-scrim absolute inset-0" />

          {/* Gentle top atmospheric mist veil so transparent navigation links read crisply */}
          <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#F4F3EA]/72 via-[#F4F3EA]/32 to-transparent dark:from-[#161E19]/75 dark:via-[#161E19]/35 dark:to-transparent" />

          {/* Soft bottom transition into the warm cream content sections below */}
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#F4F3EA]/80 via-[#F4F3EA]/22 to-transparent dark:from-[#1D241F]/90 dark:via-[#1D241F]/30 dark:to-transparent" />
        </div>

        {/* Decorative Botanical Leaves (5 Subtle Accents Around Outer Viewport Edges) */}
        {/* 1. Top-Left Outer Margin Sprig */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute top-18 -left-6 sm:top-22 sm:-left-3 xl:top-24 xl:left-1 opacity-30 xl:opacity-40 z-10"
        >
          <BotanicalSprig className="w-24 h-24 sm:w-32 sm:h-32 xl:w-36 xl:h-36 text-[#687E5B] dark:text-[#9CB089]" />
        </div>

        {/* 2. Bottom-Left Outer Corner Branch */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute bottom-2 -left-4 sm:bottom-4 sm:left-1 lg:bottom-5 lg:left-3 opacity-30 lg:opacity-38 -rotate-[22deg] z-10"
        >
          <BotanicalBranchSmall className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 text-[#4F684B] dark:text-[#9CB089]" />
        </div>

        {/* 3. Top-Right Outer Margin Leaf */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute top-20 right-1 sm:top-24 sm:right-3 lg:top-24 lg:right-5 opacity-28 lg:opacity-35 rotate-[24deg] z-10"
        >
          <BotanicalLeafSingle className="w-14 h-14 sm:w-16 sm:h-16 lg:w-20 lg:h-20 text-[#7A8F69] dark:text-[#9CB089]" />
        </div>

        {/* 4. Mid-Right Outer Edge Leaf (Desktop Only) */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute top-1/2 -translate-y-1/2 right-1 2xl:right-4 opacity-28 rotate-[42deg] hidden xl:block z-10"
        >
          <BotanicalLeafSingle className="w-16 h-16 text-[#7A8F69] dark:text-[#9CB089]" />
        </div>

        {/* 5. Bottom-Right Outer Corner Leaf */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute bottom-2 right-2 sm:bottom-4 sm:right-4 lg:bottom-5 lg:right-5 opacity-28 lg:opacity-35 rotate-[158deg] z-10"
        >
          <BotanicalLeafSingle className="w-14 h-14 sm:w-16 sm:h-16 lg:w-20 lg:h-20 text-[#7A8F69] dark:text-[#9CB089]" />
        </div>

        {/* HERO FOREGROUND CONTENT (Stationary Above Interactive Wallpaper) */}
        <div className="relative z-20 w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-28 pb-20 sm:pt-32 sm:pb-24 lg:pt-36 lg:pb-28">
          <div className="max-w-xl lg:max-w-[580px] space-y-6 sm:space-y-7">
            <h1 className="font-editorial font-medium text-[2.5rem] sm:text-[3.4rem] lg:text-[4rem] xl:text-[4.35rem] text-[#1E3124] dark:text-[#F4F3EA] leading-[1.06] tracking-[-0.02em] text-balance drop-shadow-[0_1px_16px_rgba(244,243,234,0.45)] dark:drop-shadow-[0_2px_18px_rgba(0,0,0,0.45)]">
              Smarter Waste Segregation.
              <br />
              A Cleaner Tomorrow.
            </h1>

            <p className="text-base sm:text-[1.1rem] text-[#2F4034] dark:text-[#E2E8D6] leading-[1.7] max-w-[490px] font-normal">
              Identify waste with AI, discover responsible disposal methods and
              make every small action count towards a cleaner planet.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-x-7 gap-y-4">
              <button
                id="hero-start-scan-btn"
                type="button"
                onClick={onStartScan}
                className="inline-flex items-center justify-center gap-2.5 bg-[#2D4534] hover:bg-[#3F5B44] text-white font-medium text-sm sm:text-[0.95rem] px-7 py-3.5 rounded-lg shadow-[0_10px_28px_rgba(30,49,36,0.22)] transition-colors duration-150 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2D4534]"
              >
                <span>Start Waste Scan</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                id="hero-explore-ecosort-link"
                type="button"
                onClick={() => {
                  const target = document.getElementById('home-ai-scan-section');
                  if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  } else {
                    setActiveTab('guide');
                  }
                }}
                className="inline-flex items-center gap-1.5 text-sm sm:text-[0.95rem] font-semibold text-[#1E3124] dark:text-[#F4F3EA] hover:text-[#3E5840] dark:hover:text-[#DCE5CF] underline-offset-4 hover:underline transition-colors duration-150 whitespace-nowrap"
              >
                <span>Explore EcoSort AI</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────────
          SECTION A — AI Waste Identification (Live Upload & Analyze)
         ───────────────────────────────────────────────────────────────── */}
      <section
        id="home-ai-scan-section"
        aria-labelledby="section-ai-scan-heading"
        className="bg-[#F0F0E7] py-16 sm:py-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2.5 max-w-2xl">
              <p className="eyebrow">AI Waste Identification</p>
              <h2
                id="section-ai-scan-heading"
                className="font-editorial font-medium text-3xl sm:text-4xl text-[#303832] leading-tight text-balance"
              >
                Upload a photo for instant material classification.
              </h2>
            </div>

            <button
              type="button"
              onClick={onStartScan}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#30483B] hover:text-[#526B50] self-start md:self-auto transition-colors"
            >
              <span>Full scanner (Voice, Document &amp; QR)</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-white border border-[#E5EBD8] rounded-2xl p-6 sm:p-10 shadow-[0_12px_36px_rgba(48,56,50,0.04)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              {/* Interactive Drag-and-Drop / Upload Card */}
              <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.jpg,.jpeg,.png,.webp,.heic,.heif"
                  onChange={handleFileChange}
                  className="hidden"
                  id="home-file-upload-input"
                />
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleCameraInputChange}
                  className="hidden"
                  id="home-camera-capture-input"
                />

                <CameraCaptureModal
                  isOpen={cameraModalOpen}
                  onClose={() => setCameraModalOpen(false)}
                  onCaptureFile={(file) => {
                    setCaptureSource('camera');
                    prepareImageFile(file);
                  }}
                  onFallbackUpload={() => fileInputRef.current?.click()}
                  confirmLabel="Use Photo"
                />

                {scanError && (
                  <div className="p-3.5 rounded-xl bg-[#E5EBD8] border border-[#91A779] text-[#303832] flex items-start justify-between gap-3 text-xs">
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-[#30483B] shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{scanError}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setScanError(null)}
                      aria-label="Dismiss error"
                      className="text-[#526B50] hover:text-[#303832]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {previewDataUrl ? (
                  <div className="flex-1 rounded-xl border border-[#E5EBD8] bg-[#F0F0E7]/60 p-5 flex flex-col justify-between gap-5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#303832] truncate">
                          {selectedFileName || 'Selected waste photo'}
                        </p>
                        <p className="text-xs text-[#777E79]">
                          Ready for EcoSort AI classification
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {captureSource === 'camera' && (
                          <button
                            type="button"
                            onClick={handleOpenCamera}
                            disabled={isAnalyzing}
                            className="text-xs font-medium text-[#30483B] hover:text-[#526B50] px-2.5 py-1.5 rounded-lg hover:bg-white transition-colors"
                          >
                            Retake
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={clearSelectedImage}
                          disabled={isAnalyzing}
                          className="text-xs font-medium text-[#777E79] hover:text-[#303832] px-2.5 py-1.5 rounded-lg hover:bg-white transition-colors"
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="relative rounded-xl overflow-hidden border border-[#E5EBD8] bg-[#E5EBD8] aspect-[16/10] max-h-72">
                      <img
                        src={previewDataUrl}
                        alt="Selected waste item preview"
                        className="w-full h-full object-contain bg-[#F0F0E7]"
                      />
                      {isAnalyzing && (
                        <div className="absolute inset-0 bg-[#303832]/55 backdrop-blur-xs flex flex-col items-center justify-center gap-3 text-white p-4 text-center">
                          <Loader2 className="w-7 h-7 animate-spin text-[#E5EBD8]" />
                          <p className="text-sm font-medium">
                            Identifying material &amp; disposal instructions...
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        value={itemHint}
                        onChange={(e) => setItemHint(e.target.value)}
                        disabled={isAnalyzing}
                        placeholder="Optional note (e.g. oily box, glass jar)"
                        className="flex-1 text-sm px-3.5 py-2.5 rounded-lg border border-[#E5EBD8] bg-white focus:border-[#526B50] focus:outline-none text-[#303832] placeholder-[#777E79]"
                      />
                      <button
                        id="home-analyze-waste-btn"
                        type="button"
                        onClick={handleAnalyzeSelectedImage}
                        disabled={isAnalyzing}
                        className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-[#30483B] hover:bg-[#526B50] disabled:opacity-60 text-white text-sm font-semibold whitespace-nowrap transition-colors"
                      >
                        {isAnalyzing ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Analyzing...</span>
                          </>
                        ) : (
                          <>
                            <span>Analyze Waste</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                    }}
                    onDrop={handleDrop}
                    className={`flex-1 rounded-xl border border-dashed p-8 sm:p-10 flex flex-col items-center justify-center text-center transition-colors duration-150 ${
                      isDragging
                        ? 'border-[#30483B] bg-[#E5EBD8]/70'
                        : 'border-[#91A779] bg-[#F0F0E7]/65 hover:bg-[#E5EBD8]/40'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-xl bg-[#E5EBD8] text-[#30483B] flex items-center justify-center mb-5">
                      <Upload className="w-5 h-5" />
                    </div>

                    <h3 className="font-editorial text-2xl text-[#303832] font-medium">
                      Drop a waste image here
                    </h3>
                    <p className="text-sm text-[#777E79] mt-2 max-w-md leading-relaxed">
                      Drag and drop a photo, choose an image from your device,
                      or capture one with your camera.
                    </p>

                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                      <button
                        id="home-upload-image-btn"
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#30483B] hover:bg-[#526B50] text-white text-sm font-medium transition-colors"
                      >
                        <Upload className="w-4 h-4" />
                        <span>Upload Image</span>
                      </button>

                      <button
                        id="home-camera-btn"
                        type="button"
                        onClick={handleOpenCamera}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white hover:bg-[#E5EBD8]/70 text-[#303832] border border-[#E5EBD8] text-sm font-medium transition-colors"
                      >
                        <Camera className="w-4 h-4 text-[#526B50]" />
                        <span>Use Camera</span>
                      </button>
                    </div>

                    <p className="mt-5 text-xs text-[#777E79]">
                      JPG · PNG · WEBP · Optimized automatically before analysis
                    </p>
                  </div>
                )}
              </div>

              {/* Right Column: Calm Editorial Material Still Life + 3 Steps */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-6">
                <div className="rounded-xl overflow-hidden border border-[#E5EBD8] bg-[#E5EBD8] aspect-[4/3]">
                  <img
                    src={materialsStillLifeImg}
                    alt="Clean recyclable glass bottle, folded kraft paper, and eucalyptus sprig on warm stone"
                    width={1200}
                    height={896}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="space-y-3.5 pt-1">
                  <div className="flex items-baseline gap-3 text-sm">
                    <span className="font-editorial text-base text-[#526B50] tabular-nums">
                      01.
                    </span>
                    <span className="text-[#303832]">
                      Upload a photo or snap an item directly from your camera.
                    </span>
                  </div>
                  <div className="flex items-baseline gap-3 text-sm">
                    <span className="font-editorial text-base text-[#526B50] tabular-nums">
                      02.
                    </span>
                    <span className="text-[#303832]">
                      EcoSort AI classifies the material, recyclability, and
                      contamination risk.
                    </span>
                  </div>
                  <div className="flex items-baseline gap-3 text-sm">
                    <span className="font-editorial text-base text-[#526B50] tabular-nums">
                      03.
                    </span>
                    <span className="text-[#303832]">
                      Follow clear bin guidance and log your sorting impact.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────────
          SECTION B — Explore Waste Categories (9 Curated Cards)
         ───────────────────────────────────────────────────────────────── */}
      <section
        aria-labelledby="section-categories-heading"
        className="relative bg-[#E5EBD8]/45 border-y border-[#E5EBD8] py-16 sm:py-24"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-4 right-4 opacity-35 hidden lg:block rotate-180"
        >
          <BotanicalSprig className="w-44 h-44 text-[#91A779]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-10 relative">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2.5 max-w-2xl">
              <p className="eyebrow">Explore Waste Categories</p>
              <h2
                id="section-categories-heading"
                className="font-editorial font-medium text-3xl sm:text-4xl text-[#303832] leading-tight text-balance"
              >
                Nine material streams, clearly understood.
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#30483B] hover:text-[#526B50] self-start md:self-auto transition-colors"
            >
              <span>Read complete rules</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {WASTE_CATEGORIES.map((category) => (
              <button
                key={category.key}
                type="button"
                onClick={() => setActiveTab('guide')}
                className="group bg-white border border-[#E5EBD8] hover:border-[#91A779] rounded-xl p-6 text-left transition-all duration-150 hover:shadow-[0_10px_28px_rgba(48,72,59,0.06)] flex items-start gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#526B50]"
              >
                <div className="w-14 h-14 rounded-xl bg-[#F0F0E7] border border-[#E5EBD8] flex items-center justify-center shrink-0">
                  <WasteCategoryIllustration
                    category={category.key}
                    className="w-10 h-10"
                  />
                </div>
                <div className="min-w-0 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-editorial text-xl font-medium text-[#303832] group-hover:text-[#30483B] transition-colors">
                      {category.title}
                    </h3>
                    <ChevronRight className="w-4 h-4 text-[#91A779] group-hover:text-[#30483B] shrink-0 transition-colors" />
                  </div>
                  <p className="text-xs font-medium text-[#526B50]">
                    {category.stream}
                  </p>
                  <p className="text-xs text-[#777E79] leading-relaxed">
                    {category.summary}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────────
          SECTION C — Your Environmental Impact (Real User Metrics)
         ───────────────────────────────────────────────────────────────── */}
      <section
        aria-labelledby="section-impact-heading"
        className="bg-[#F0F0E7] py-16 sm:py-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2.5 max-w-2xl">
              <p className="eyebrow">Your Environmental Impact</p>
              <h2
                id="section-impact-heading"
                className="font-editorial font-medium text-3xl sm:text-4xl text-[#303832] leading-tight text-balance"
              >
                Measure every mindful sorting decision.
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('impact')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#30483B] hover:text-[#526B50] self-start md:self-auto transition-colors"
            >
              <span>Open Impact Dashboard</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Editorial Landscape Frame */}
            <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-[#E5EBD8] bg-[#30483B] min-h-[280px]">
              <img
                src={mountainValleyImg}
                alt="Misty green mountain valley with a clear woodland stream"
                width={1376}
                height={768}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#303832]/80 via-[#303832]/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7 text-white space-y-1.5">
                <p className="text-xs tracking-wider uppercase text-[#E5EBD8]">
                  Life-Cycle Awareness
                </p>
                <p className="font-editorial text-xl sm:text-2xl leading-snug">
                  Accurate separation protects recovery streams and reduces
                  landfill emissions.
                </p>
              </div>
            </div>

            {/* Real User Statistics Panel */}
            <div className="lg:col-span-7 bg-white border border-[#E5EBD8] rounded-2xl p-6 sm:p-9 flex flex-col justify-between gap-8">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pb-7 border-b border-[#E5EBD8]">
                <div className="space-y-1">
                  <div className="font-editorial text-4xl text-[#30483B] tabular-nums">
                    {metrics.itemsScanned}
                  </div>
                  <div className="text-xs font-medium text-[#777E79]">
                    Items classified
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="font-editorial text-4xl text-[#30483B] tabular-nums">
                    {metrics.totalCarbonSavedKg.toFixed(1)} kg
                  </div>
                  <div className="text-xs font-medium text-[#777E79]">
                    Estimated CO₂e avoided
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="font-editorial text-4xl text-[#30483B] tabular-nums">
                    {metrics.itemsScanned > 0 ? metrics.ecoScore : '—'}
                  </div>
                  <div className="text-xs font-medium text-[#777E79]">
                    Eco score · {metrics.streakDays}d streak
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[#777E79]">
                  <span className="font-medium text-[#303832]">
                    Recorded Stream Breakdown
                  </span>
                  <span className="tabular-nums">
                    {metrics.correctlySorted} sorted · {metrics.ecoPoints} pts
                  </span>
                </div>

                <div className="space-y-3">
                  {breakdownRows.map((row) => {
                    const pct =
                      metrics.itemsScanned > 0
                        ? Math.round((row.count / totalClassified) * 100)
                        : 0;
                    return (
                      <div key={row.label} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#777E79]">{row.label}</span>
                          <span className="font-medium text-[#303832] tabular-nums">
                            {row.count}
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[#E5EBD8] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${row.barColor}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────────
          SECTION D — Waste Guide and Disposal
         ───────────────────────────────────────────────────────────────── */}
      <section
        aria-labelledby="section-guide-disposal-heading"
        className="bg-[#E5EBD8]/45 border-y border-[#E5EBD8] py-16 sm:py-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-[#E5EBD8] bg-white shadow-[0_18px_45px_rgba(48,56,50,0.06)] aspect-[4/3]">
                <img
                  src={sortingStudioImg}
                  alt="Sunlit natural oak recycling bins and botanical olive tree in a minimalist home studio"
                  width={1200}
                  height={896}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-7">
              <div className="space-y-3">
                <p className="eyebrow">Waste Guide &amp; Disposal</p>
                <h2
                  id="section-guide-disposal-heading"
                  className="font-editorial font-medium text-3xl sm:text-4xl text-[#303832] leading-tight text-balance"
                >
                  Practical rules and verified local drop-off centers.
                </h2>
                <p className="text-sm sm:text-base text-[#777E79] leading-relaxed">
                  Consult clear preparation checklists for tricky packaging or
                  locate municipal facilities for electronics, batteries, and
                  household chemicals.
                </p>
              </div>

              <div className="space-y-4">
                <button
                  id="home-guide-card-btn"
                  type="button"
                  onClick={() => setActiveTab('guide')}
                  className="group w-full bg-white border border-[#E5EBD8] hover:border-[#91A779] rounded-xl p-5 text-left flex items-center justify-between gap-4 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-[#E5EBD8] text-[#30483B] flex items-center justify-center shrink-0">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-[#303832] group-hover:text-[#30483B]">
                        Waste Segregation Guide
                      </h3>
                      <p className="text-xs sm:text-sm text-[#777E79] mt-0.5">
                        Resin codes #1–#7, rinsing tips, and common recycling
                        myths.
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#526B50] shrink-0" />
                </button>

                <button
                  id="home-centers-card-btn"
                  type="button"
                  onClick={() => setActiveTab('centers')}
                  className="group w-full bg-white border border-[#E5EBD8] hover:border-[#91A779] rounded-xl p-5 text-left flex items-center justify-between gap-4 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-[#E5EBD8] text-[#30483B] flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-[#303832] group-hover:text-[#30483B]">
                        Disposal Center Directory
                      </h3>
                      <p className="text-xs sm:text-sm text-[#777E79] mt-0.5">
                        Authorized drop-off points and community recycling
                        events.
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#526B50] shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────────
          SECTION E — Recent Activity
         ───────────────────────────────────────────────────────────────── */}
      <section
        aria-labelledby="section-activity-heading"
        className="bg-[#F0F0E7] pt-16 sm:pt-24 pb-10 sm:pb-14"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-2">
              <p className="eyebrow">Recent Activity</p>
              <h2
                id="section-activity-heading"
                className="font-editorial font-medium text-3xl text-[#303832]"
              >
                Your latest identifications.
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#30483B] hover:text-[#526B50] self-start sm:self-auto transition-colors"
            >
              <span>View complete history &amp; gallery</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-white border border-[#E5EBD8] rounded-2xl p-6 sm:p-8">
            {latestScans.length > 0 ? (
              <div className="divide-y divide-[#E5EBD8]">
                {latestScans.map((scan) => (
                  <button
                    key={scan.id}
                    type="button"
                    onClick={() => onSelectScan(scan)}
                    className="w-full py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-left hover:bg-[#F0F0E7]/50 -mx-3 px-3 rounded-xl transition-colors"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-12 h-12 rounded-lg bg-[#E5EBD8] overflow-hidden shrink-0 flex items-center justify-center">
                        {scan.imageUrl ? (
                          <img
                            src={scan.imageUrl}
                            alt={scan.detectedItem}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Leaf className="w-4 h-4 text-[#30483B]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#303832] truncate">
                          {scan.detectedItem}
                        </div>
                        <div className="text-xs text-[#777E79] truncate mt-0.5">
                          {scan.categoryLabel} · {scan.material} ·{' '}
                          {formatScanDate(scan.timestamp)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="hidden sm:inline text-xs font-medium text-[#526B50] max-w-[180px] truncate">
                        {scan.binColor || scan.recyclability}
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#777E79]" />
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#303832]">
                    No scans saved yet
                  </p>
                  <p className="text-xs sm:text-sm text-[#777E79]">
                    Once you classify an item and log it, your scan history and
                    photo gallery will appear here.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onStartScan}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E5EBD8] hover:bg-[#91A779]/40 text-[#30483B] text-xs font-semibold whitespace-nowrap self-start sm:self-auto transition-colors"
                >
                  <span>Start first scan</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────────
          SECTION F — Ask AI (Compact Editorial Assistant Introduction)
         ───────────────────────────────────────────────────────────────── */}
      <section
        aria-labelledby="section-ask-ai-heading"
        className="bg-[#F0F0E7] pt-6 pb-20 sm:pb-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="bg-white border border-[#E5EBD8] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-[0_12px_36px_rgba(48,56,50,0.04)]">
            <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center space-y-5">
              <p className="eyebrow">Ask AI Assistant</p>
              <h2
                id="section-ask-ai-heading"
                className="font-editorial font-medium text-3xl sm:text-4xl text-[#303832] leading-tight text-balance"
              >
                Questions about tricky packaging? Ask EcoSort AI.
              </h2>
              <p className="text-sm sm:text-base text-[#777E79] leading-relaxed max-w-xl">
                Get grounded answers on contaminated cardboard, compostable
                plastics, battery handling, and municipal guidelines anytime.
              </p>
              <div className="pt-2">
                <button
                  id="home-open-ask-ai-btn"
                  type="button"
                  onClick={() => setActiveTab('chat')}
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-lg bg-[#30483B] hover:bg-[#526B50] text-white text-sm font-medium transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Ask EcoSort AI</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#E5EBD8]/40 min-h-[220px]">
              <img
                src={botanicalStudyImg}
                alt="Fresh olive and eucalyptus branches on warm handmade cotton paper"
                width={1200}
                height={896}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
