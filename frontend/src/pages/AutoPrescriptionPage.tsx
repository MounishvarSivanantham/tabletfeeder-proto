import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { prescriptionsApi, type ExtractedMedicationDto } from '../services/api';
import {
  Sparkles,
  Upload,
  FileImage,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Utensils,
  Sun,
  Sunset,
  Moon,
  Clock,
  RotateCw,
  Calculator,
} from 'lucide-react';

export function AutoPrescriptionPage() {
  const navigate = useNavigate();

  // Step 1: Upload, Step 2: AI Analyzing, Step 3: Review & Authorize, Step 4: Success Confirmed
  const [stage, setStage] = useState<'upload' | 'analyzing' | 'review' | 'confirmed'>('upload');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('sample-rx-cardiometabolic.jpg');
  const [extractedData, setExtractedData] = useState<ExtractedMedicationDto[]>([]);
  const [doctorInfo, setDoctorInfo] = useState({ doctor: '', patient: '', date: '' });
  const [authorizing, setAuthorizing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sample Doctor Prescription presets for instant 1-click testing
  const samplePresets = [
    {
      title: 'Dr. Evelyn Reed (Cardiometabolic Rx)',
      subtitle: 'Metformin (Mrng + Night, After Food) + Atorvastatin (Night) + Lisinopril (Mrng, Before Food)',
      image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80',
    },
    {
      title: 'Dr. Marcus Vance (Post-Operative Rx)',
      subtitle: 'Amoxicillin (Mrng + Noon + Night, After Food) + Omeprazole (Mrng, Before Food)',
      image: 'https://images.unsplash.com/photo-1585435557343-3b092031a831?w=600&auto=format&fit=crop&q=80',
    },
  ];

  // Client-side image optimizer to keep uploads fast and light
  const optimizeImage = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const MAX_DIM = 1600;
          let width = img.width;
          let height = img.height;

          if (width > height && width > MAX_DIM) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          } else if (height > MAX_DIM) {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(e.target?.result as string);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        };
        img.onerror = () => resolve(e.target?.result as string);
        img.src = e.target?.result as string;
      };
      reader.onerror = () => {
        resolve(samplePresets[0].image);
      };
      reader.readAsDataURL(file);
    });
  };

  // Trigger file selection
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      try {
        const optimized = await optimizeImage(file);
        setSelectedImage(optimized);
      } catch {
        const reader = new FileReader();
        reader.onload = () => {
          setSelectedImage(reader.result as string);
        };
        reader.readAsDataURL(file);
      }
    }
  };

  // Run AI Analysis
  const handleRunAiAnalysis = async (presetImg?: string) => {
    setStage('analyzing');
    setError(null);

    const imgToUse = presetImg || selectedImage || samplePresets[0].image;
    setSelectedImage(imgToUse);

    try {
      // Simulate real AI neural scan duration
      setTimeout(async () => {
        try {
          const res = await prescriptionsApi.analyze({ imageUrl: imgToUse });
          setExtractedData(res.extractedMedications);
          setDoctorInfo({
            doctor: res.doctorName,
            patient: res.patientName,
            date: new Date(res.dateParsed).toLocaleDateString(),
          });
          setStage('review');
        } catch (err: any) {
          const msg = err.response?.data?.error || err.message || 'Analysis failed. Please try again.';
          setError(msg);
          setStage('upload');
        }
      }, 1600);
    } catch (err: any) {
      const msg = err.response?.data?.error || err.message || 'Analysis failed. Please try again.';
      setError(msg);
      setStage('upload');
    }
  };

  // Toggle meal timing on extracted medication
  const toggleMealTiming = (index: number) => {
    setExtractedData((prev) =>
      prev.map((med, idx) =>
        idx === index
          ? {
              ...med,
              mealTiming: med.mealTiming === 'BEFORE_FOOD' ? 'AFTER_FOOD' : 'BEFORE_FOOD',
            }
          : med
      )
    );
  };

  // Toggle periods (Morning / Afternoon / Night)
  const togglePeriod = (index: number, period: 'MORNING' | 'AFTERNOON' | 'NIGHT') => {
    setExtractedData((prev) =>
      prev.map((med, idx) => {
        if (idx !== index) return med;
        const exists = med.periods.includes(period);
        const newPeriods = exists ? med.periods.filter((p) => p !== period) : [...med.periods, period];
        // Ensure at least 1 period remains
        if (newPeriods.length === 0) return med;
        const dosesPerDay = newPeriods.length;
        const monthlyRequirement = dosesPerDay * 30;
        return {
          ...med,
          periods: newPeriods,
          dosesPerDay,
          monthlyRequirement,
          estimatedRefills: Math.max(1, Math.ceil(monthlyRequirement / med.slotCapacity) - 1),
        };
      })
    );
  };

  // Authorize schedule and activate dispenser
  const handleAuthorize = async () => {
    setAuthorizing(true);
    setError(null);
    try {
      await prescriptionsApi.authorize({ medications: extractedData });
      setStage('confirmed');
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Authorization failed');
    } finally {
      setAuthorizing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col justify-between select-none">
      {/* Top Header */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-20 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-600 to-cyan-600 text-white flex items-center justify-center font-bold shadow-sm">
              <Sparkles size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-black text-lg tracking-tight text-slate-900">
                  AUTO MODE // AI PRESCRIPTION SCANNER
                </span>
                <span className="font-mono text-[9px] bg-sky-100 text-sky-800 border border-sky-200 px-2 py-0.5 rounded-full font-bold">
                  OCR + NLP
                </span>
              </div>
              <p className="font-mono text-[10px] text-slate-500 uppercase tracking-wider">
                Photo Upload → Vision OCR → Meal Timing → Optimal Radial Slot Order
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="text-xs font-mono font-bold text-slate-500 hover:text-slate-800"
          >
            ← BACK TO DASHBOARD
          </button>
        </div>
      </header>

      {/* Main Flow Canvas */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-mono flex items-center gap-2">
            <AlertTriangle size={16} className="text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* STAGE 1: UPLOAD PHOTO */}
        {stage === 'upload' && (
          <div className="max-w-3xl mx-auto space-y-8">
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-display font-black text-slate-900 tracking-tight">
                Upload Doctor's Paper Prescription
              </h1>
              <p className="font-sans text-sm text-slate-600 max-w-xl mx-auto">
                Snap or upload a photo of your doctor's handwritten or printed prescription slip. Our medical vision engine will parse the medicine names, timings relative to food, and calculate monthly replenishment counts.
              </p>
            </div>

            {/* Drag & Drop Upload Container */}
            <div className="rounded-2xl border-2 border-dashed border-sky-300 bg-white p-8 text-center hover:border-sky-500 transition-all shadow-sm">
              <input
                type="file"
                id="prescription-file-upload"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
              <label
                htmlFor="prescription-file-upload"
                className="cursor-pointer flex flex-col items-center justify-center space-y-3"
              >
                <div className="w-16 h-16 rounded-2xl bg-sky-50 border border-sky-200 text-sky-600 flex items-center justify-center shadow-inner">
                  <Upload size={28} />
                </div>
                <div>
                  <span className="font-mono text-sm font-bold text-sky-800 block">
                    CLICK TO BROWSE OR DRAG & DROP PHOTO
                  </span>
                  <span className="font-mono text-xs text-slate-400 mt-1 block">
                    Supported: JPEG, PNG, HEIC, WebP (Clinical clarity recommended)
                  </span>
                </div>
              </label>

              {selectedImage && (
                <div className="mt-4 p-3 bg-sky-50 rounded-xl border border-sky-200 inline-flex items-center gap-2 text-xs font-mono text-sky-900 font-bold">
                  <FileImage size={16} className="text-sky-600" />
                  <span>Selected: {fileName}</span>
                </div>
              )}
            </div>

            {selectedImage && (
              <button
                type="button"
                onClick={() => handleRunAiAnalysis()}
                className="w-full btn-primary py-3.5 rounded-xl font-mono text-sm uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-md"
              >
                <Sparkles size={18} />
                <span>ANALYZE PRESCRIPTION WITH AI ENGINE</span>
              </button>
            )}

            {/* Instant Sample Prescriptions for Testing */}
            <div className="space-y-3 pt-4 border-t border-slate-200">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-slate-500 block">
                Or test with instant clinical sample prescriptions:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {samplePresets.map((preset, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleRunAiAnalysis(preset.image)}
                    className="p-4 rounded-xl border border-slate-200 bg-white hover:border-sky-500 hover:shadow-md transition-all cursor-pointer group space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display font-black text-sm text-slate-900 group-hover:text-sky-700">
                        {preset.title}
                      </span>
                      <ArrowRight size={14} className="text-slate-400 group-hover:text-sky-600" />
                    </div>
                    <p className="font-sans text-xs text-slate-500 line-clamp-2">
                      {preset.subtitle}
                    </p>
                    <span className="inline-block font-mono text-[9px] bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded">
                      CLICK TO SCAN SAMPLE
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STAGE 2: AI ANALYZING ANIMATION */}
        {stage === 'analyzing' && (
          <div className="max-w-xl mx-auto text-center py-16 space-y-6">
            <div className="relative w-40 h-40 mx-auto rounded-2xl overflow-hidden border-2 border-sky-400 bg-slate-900 shadow-2xl flex items-center justify-center">
              {/* Scanline */}
              <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-pulse shadow-[0_0_20px_#22d3ee]" />
              <img
                src={selectedImage || samplePresets[0].image}
                alt="Scanning Prescription"
                className="w-full h-full object-cover opacity-60"
              />
              <div className="absolute inset-0 bg-sky-900/40 backdrop-blur-[1px]" />
              <Sparkles size={42} className="text-white relative z-10 animate-spin" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-display font-black text-slate-900 tracking-tight">
                AI Vision Model Parsing Prescription...
              </h2>
              <div className="font-mono text-xs text-slate-500 space-y-1">
                <p>1. Extracting handwriting & medication names...</p>
                <p>2. Identifying meal timing (*Before Food* vs. *After Food*)...</p>
                <p>3. Mapping daily periods (*Morning*, *Afternoon*, *Night*)...</p>
                <p>4. Calculating 30-day monthly tablet demand...</p>
                <p>5. Allocating optimal rotary chambers (Slots 1–10)...</p>
              </div>
            </div>
          </div>
        )}

        {/* STAGE 3: INTERACTIVE VERIFICATION & AUTHORIZATION */}
        {stage === 'review' && (
          <div className="space-y-8">
            {/* Review Header Banner */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1 mb-2">
                  <CheckCircle2 size={13} className="text-emerald-600" />
                  <span>AI EXTRACTION COMPLETE // VERIFICATION GATE</span>
                </div>
                <h1 className="text-2xl font-display font-black text-slate-900 tracking-tight">
                  Verify & Authorize Extracted Dosage Schedule
                </h1>
                <p className="font-sans text-xs text-slate-600 mt-1">
                  Physician: <strong>{doctorInfo.doctor}</strong> • Patient: <strong>{doctorInfo.patient}</strong>
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStage('upload')}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-mono text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                >
                  RE-SCAN PHOTO
                </button>
                <button
                  type="button"
                  onClick={handleAuthorize}
                  disabled={authorizing}
                  className="btn-primary px-6 py-2.5 rounded-xl font-mono text-xs uppercase tracking-wider font-bold flex items-center gap-2 shadow-md"
                >
                  {authorizing ? (
                    <>
                      <RotateCw size={14} className="animate-spin text-white" />
                      <span>AUTHORIZING & PROGRAMMING...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={15} />
                      <span>AUTHORIZE & FILL CAROUSEL</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Extracted Medications Cards Grid */}
            <div className="space-y-4">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-slate-700 block">
                Extracted Prescription Items ({extractedData.length} Tablets Detected):
              </span>

              {extractedData.map((med, index) => (
                <div
                  key={index}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 hover:border-sky-300 transition-all"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                    {/* Medicine Identity & Form Factor */}
                    <div className="flex items-center gap-3.5">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-white shadow-sm font-mono text-base"
                        style={{ backgroundColor: med.color }}
                      >
                        {med.tabletType === 'oval' ? '⬯' : '●'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="font-display font-black text-xl text-slate-900">
                            {med.name}
                          </h2>
                          <span className="font-mono text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                            {med.dosage} {med.unit}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-slate-500 uppercase mt-0.5 block">
                          Form Factor: {med.tabletType} • 1 tablet per dose
                        </span>
                      </div>
                    </div>

                    {/* Auto-Recommended Cabinet / Slot Badge */}
                    <div className="bg-sky-50 border-2 border-sky-500 rounded-xl px-4 py-2 text-right">
                      <span className="font-mono text-[9px] uppercase tracking-widest font-black text-sky-800 block">
                        AUTO-RECOMMENDED CHAMBER
                      </span>
                      <span className="font-display font-black text-xl text-sky-900 block leading-tight">
                        SLOT #{med.recommendedSlot}
                      </span>
                    </div>
                  </div>

                  {/* Meal Timing & Daily Period Toggles */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                    {/* Meal Timing Selector (Before vs After Food) */}
                    <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] uppercase font-bold text-slate-600 flex items-center gap-1.5">
                          <Utensils size={13} className="text-slate-500" />
                          MEAL TIMING (AI EXTRACTED)
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleMealTiming(index)}
                          className="font-mono text-[9px] text-sky-700 underline font-bold"
                        >
                          TOGGLE
                        </button>
                      </div>

                      <div className="flex gap-2 font-mono text-xs">
                        <button
                          type="button"
                          onClick={() => toggleMealTiming(index)}
                          className={`flex-1 py-2 px-3 rounded-lg border flex items-center justify-center gap-1.5 font-bold transition-all ${
                            med.mealTiming === 'BEFORE_FOOD'
                              ? 'bg-amber-100 border-amber-300 text-amber-900 shadow-sm font-black'
                              : 'bg-white border-slate-200 text-slate-400 hover:text-slate-700'
                          }`}
                        >
                          <span>🍏 BEFORE FOOD</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleMealTiming(index)}
                          className={`flex-1 py-2 px-3 rounded-lg border flex items-center justify-center gap-1.5 font-bold transition-all ${
                            med.mealTiming === 'AFTER_FOOD'
                              ? 'bg-emerald-100 border-emerald-300 text-emerald-900 shadow-sm font-black'
                              : 'bg-white border-slate-200 text-slate-400 hover:text-slate-700'
                          }`}
                        >
                          <span>🍽️ AFTER FOOD</span>
                        </button>
                      </div>
                    </div>

                    {/* Daily Dosing Periods (Morning, Afternoon, Night) */}
                    <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                      <span className="font-mono text-[10px] uppercase font-bold text-slate-600 flex items-center gap-1.5">
                        <Clock size={13} className="text-slate-500" />
                        DOSING PERIODS ({med.periods.length} TIMES PER DAY)
                      </span>

                      <div className="flex gap-2 font-mono text-xs">
                        {/* Morning */}
                        <button
                          type="button"
                          onClick={() => togglePeriod(index, 'MORNING')}
                          className={`flex-1 py-2 rounded-lg border flex flex-col items-center justify-center gap-0.5 font-bold transition-all ${
                            med.periods.includes('MORNING')
                              ? 'bg-sky-100 border-sky-300 text-sky-900 shadow-sm font-black'
                              : 'bg-white border-slate-200 text-slate-400'
                          }`}
                        >
                          <Sun size={13} />
                          <span className="text-[10px]">MRNG (08:00)</span>
                        </button>

                        {/* Afternoon */}
                        <button
                          type="button"
                          onClick={() => togglePeriod(index, 'AFTERNOON')}
                          className={`flex-1 py-2 rounded-lg border flex flex-col items-center justify-center gap-0.5 font-bold transition-all ${
                            med.periods.includes('AFTERNOON')
                              ? 'bg-sky-100 border-sky-300 text-sky-900 shadow-sm font-black'
                              : 'bg-white border-slate-200 text-slate-400'
                          }`}
                        >
                          <Sunset size={13} />
                          <span className="text-[10px]">NOON (13:00)</span>
                        </button>

                        {/* Night */}
                        <button
                          type="button"
                          onClick={() => togglePeriod(index, 'NIGHT')}
                          className={`flex-1 py-2 rounded-lg border flex flex-col items-center justify-center gap-0.5 font-bold transition-all ${
                            med.periods.includes('NIGHT')
                              ? 'bg-sky-100 border-sky-300 text-sky-900 shadow-sm font-black'
                              : 'bg-white border-slate-200 text-slate-400'
                          }`}
                        >
                          <Moon size={13} />
                          <span className="text-[10px]">NIGHT (20:00)</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Monthly Dosage Suggestion & Formula Calculation */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 font-mono">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-sky-100 text-sky-800 flex items-center justify-center font-bold">
                        <Calculator size={18} />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase font-bold block">
                          MONTHLY DOSAGE CALCULATION
                        </span>
                        <span className="text-xs text-slate-800 font-bold block">
                          Formula: {med.dosesPerDay} doses/day × 30 days ={' '}
                          <span className="text-sky-700 font-black text-sm">
                            {med.monthlyRequirement} tablets / month
                          </span>
                        </span>
                      </div>
                    </div>

                    <div className="text-right text-xs">
                      <span className="text-[10px] text-slate-500 uppercase block font-medium">
                        CHAMBER CAPACITY: 10 TABLETS
                      </span>
                      <span className="font-bold text-slate-900">
                        Fill Slot #{med.recommendedSlot} with 10 tablets{' '}
                        <span className="text-emerald-700">({med.estimatedRefills} refills remaining)</span>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Final Authorization Action */}
            <div className="p-6 bg-gradient-to-r from-sky-50 to-cyan-50 border border-sky-200 rounded-2xl flex flex-wrap items-center justify-between gap-4 shadow-sm">
              <div className="space-y-1">
                <span className="font-display font-black text-lg text-slate-900 block">
                  Ready to Load & Program the Feeder?
                </span>
                <p className="font-sans text-xs text-slate-600 max-w-xl">
                  Authorizing will assign these medicines to their designated radial slots, configure automated daily drop times according to meal context, and prime the 3D stepper simulation.
                </p>
              </div>

              <button
                type="button"
                onClick={handleAuthorize}
                disabled={authorizing}
                className="btn-primary py-3.5 px-8 rounded-xl font-mono text-sm uppercase tracking-wider font-black flex items-center gap-2.5 shadow-lg"
              >
                {authorizing ? (
                  <span>ACTIVATING SLOTS...</span>
                ) : (
                  <>
                    <CheckCircle2 size={18} />
                    <span>CONFIRM & AUTHORIZE SCHEDULE</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* STAGE 4: CONFIRMED & ACTIVATED */}
        {stage === 'confirmed' && (
          <div className="max-w-xl mx-auto text-center py-12 space-y-6 bg-white border border-slate-200 rounded-2xl p-8 shadow-xl">
            <div className="w-20 h-20 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto shadow-md">
              <CheckCircle2 size={42} />
            </div>

            <div className="space-y-2">
              <h1 className="text-3xl font-display font-black text-slate-900 tracking-tight">
                Dispenser Programmed & Activated!
              </h1>
              <p className="font-sans text-sm text-slate-600">
                Your doctor's prescription has been authorized. The 10-slot rotary carousel has been populated with optimal chamber assignments and meal timings.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left font-mono text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">PROGRAMMED SLOTS:</span>
                <span className="font-bold text-slate-900">{extractedData.length} Active Chambers</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">ESTIMATED MONTHLY TABLETS:</span>
                <span className="font-bold text-sky-700">
                  {extractedData.reduce((acc, m) => acc + m.monthlyRequirement, 0)} Tablets
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">HARDWARE STATUS:</span>
                <span className="font-bold text-emerald-700">ARMED // READY</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/mechanism')}
                className="flex-1 btn-primary py-3 rounded-xl font-mono text-xs uppercase tracking-wider font-bold flex items-center justify-center gap-2 shadow-sm"
              >
                <span>INSPECT 3D ROTOR DIGITAL TWIN</span>
                <ArrowRight size={15} />
              </button>
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="flex-1 btn-secondary py-3 rounded-xl font-mono text-xs uppercase tracking-wider font-bold"
              >
                GO TO DASHBOARD
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
