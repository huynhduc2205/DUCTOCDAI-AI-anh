
import React, { useEffect, useState, useMemo } from 'react';
import { DownloadIcon, XMarkIcon, SparklesIcon } from './Icons';
import Spinner from './Spinner';
import { upscaleToTarget, FitMode } from '../utils/upscale';
import { downloadCanvas } from '../utils/download';


interface ImageModalProps {
  imageUrl: string;
  displayText: string;
  onClose: () => void;
  show: boolean;
}

const enhancementWorkerCode = `
let cvReady = false;

// Wrap in a try-catch in case the CDN is down
try {
    self.importScripts('https://docs.opencv.org/4.9.0/opencv.js');
} catch (e) {
    self.postMessage({ type: 'error', message: 'Failed to load OpenCV script. Please check your network connection.' });
}


self.cv.onRuntimeInitialized = () => {
    cvReady = true;
    self.postMessage({ type: 'ready' });
};

self.onmessage = async (e) => {
    if (!cvReady) {
        // If cv is not ready, wait and retry. This handles race conditions.
        setTimeout(() => self.onmessage(e), 100);
        return;
    }
    
    console.log('[ENH] Worker started with options:', e.data);

    const { blob, level } = e.data;
    const cv = self.cv;

    try {
        const bitmap = await self.createImageBitmap(blob);
        
        // **FIX:** Use OffscreenCanvas and matFromImageData to avoid HTMLImageElement reference
        const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(bitmap, 0, 0);
        const imageData = ctx.getImageData(0, 0, bitmap.width, bitmap.height);
        const src = cv.matFromImageData(imageData);
        
        // --- Refined Enhancement Pipeline based on user feedback ---
        
        // 1. CLAHE for local contrast enhancement
        const lab = new cv.Mat();
        cv.cvtColor(src, lab, cv.COLOR_RGBA2LAB);
        const labPlanes = new cv.MatVector();
        cv.split(lab, labPlanes);
        const clahe = new cv.CLAHE(3.0, new cv.Size(8, 8));
        const L = labPlanes.get(0);
        clahe.apply(L, L);
        cv.merge(labPlanes, lab);
        cv.cvtColor(lab, src, cv.COLOR_LAB2RGBA);

        // 2. Unsharp Mask for sharpening
        // Sanitize input and map to sigma (blur radius)
        const safeLevel = level || 'medium';
        const sigmaMap = { low: 0.8, medium: 1.2, high: 1.6 };
        const sigma = sigmaMap[safeLevel] ?? 1.2;
        const amount = 0.6; // Use a constant sharpening amount
        
        const blur = new cv.Mat();
        cv.GaussianBlur(src, blur, new cv.Size(0, 0), sigma);
        cv.addWeighted(src, 1.0 + amount, blur, -amount, 0, src);

        // 3. Bilateral Filter for noise reduction (using a separate destination Mat for safety)
        const final = new cv.Mat();
        cv.bilateralFilter(src, final, 5, 30, 5, cv.BORDER_DEFAULT);
        
        const offscreenCanvas = new OffscreenCanvas(final.cols, final.rows);
        cv.imshow(offscreenCanvas, final);
        const enhancedBlob = await offscreenCanvas.convertToBlob({ type: 'image/png' });

        // Memory cleanup
        src.delete(); L.delete(); lab.delete(); labPlanes.delete(); clahe.delete(); blur.delete(); final.delete();
        
        console.log('[ENH] Worker finished successfully.');
        self.postMessage({ type: 'result', enhancedBlob });

    } catch (err) {
        // Post back a more detailed error for easier debugging
        const errorMessage = err.message || err.toString();
        console.error('[ENH] Worker error:', errorMessage);
        self.postMessage({ type: 'error', message: errorMessage });
    }
};
`;


const ImageModal: React.FC<ImageModalProps> = ({ imageUrl, displayText, onClose, show }) => {
  // Common State
  const [activeTab, setActiveTab] = useState<'download' | 'enhance'>('download');
  
  // Download State
  const [downloadSize, setDownloadSize] = useState<'api' | '2k' | '4k'>('4k');
  const [fitMode, setFitMode] = useState<FitMode>('fit');
  const [downloadFormat, setDownloadFormat] = useState<'jpg' | 'png'>('jpg');
  const [isDownloading, setIsDownloading] = useState(false);

  // Enhancement State
  const [worker, setWorker] = useState<Worker | null>(null);
  const [cvReady, setCvReady] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [enhancedImageUrl, setEnhancedImageUrl] = useState<string | null>(null);
  const [enhanceLevel, setEnhanceLevel] = useState<'low' | 'medium' | 'high'>('medium');
  const [showOriginal, setShowOriginal] = useState(false);

  const displayUrl = useMemo(() => {
    if (enhancedImageUrl && !showOriginal) {
      return enhancedImageUrl;
    }
    return imageUrl;
  }, [imageUrl, enhancedImageUrl, showOriginal]);

  // Worker setup and lifecycle
  useEffect(() => {
    const workerBlob = new Blob([enhancementWorkerCode], { type: 'application/javascript' });
    const workerUrl = URL.createObjectURL(workerBlob);
    const newWorker = new Worker(workerUrl);
    setWorker(newWorker);

    newWorker.onmessage = (e: MessageEvent) => {
        const { type, enhancedBlob, message } = e.data;
        if (type === 'ready') {
            setCvReady(true);
        } else if (type === 'result' && enhancedBlob) {
            const url = URL.createObjectURL(enhancedBlob);
            setEnhancedImageUrl(url);
            setIsEnhancing(false);
        } else if (type === 'error') {
            console.error('Enhancement worker error:', message);
            alert('Lỗi trong quá trình xử lý ảnh: ' + message);
            setIsEnhancing(false);
        }
    };

    const currentEnhancedUrl = enhancedImageUrl;

    return () => {
        newWorker.terminate();
        URL.revokeObjectURL(workerUrl);
        if (currentEnhancedUrl) {
            URL.revokeObjectURL(currentEnhancedUrl);
        }
    };
  }, []); // Run only once

  // Modal show/hide logic
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (show) {
      window.addEventListener('keydown', handleKeyDown);
      // Reset state when modal opens
      if (enhancedImageUrl) URL.revokeObjectURL(enhancedImageUrl);
      setEnhancedImageUrl(null);
      setShowOriginal(false);
      setActiveTab('download');
    }
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [show, onClose, enhancedImageUrl]);

  const handleAdvancedDownload = async () => {
      setIsDownloading(true);
      try {
        const urlToDownload = enhancedImageUrl || imageUrl;
        const response = await fetch(urlToDownload);
        const blob = await response.blob();

        if (downloadSize === 'api') {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const extension = blob.type.split('/')[1] || 'png';
            a.download = `ductocdai-ai_original.${extension}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            return;
        }

        const targetLongEdge = downloadSize === '2k' ? 2048 : 3840;
        const canvas = await upscaleToTarget(blob, {
            targetLongEdge,
            fit: fitMode,
            bg: 'average',
        });
        await downloadCanvas(canvas, {
            format: downloadFormat,
            basename: `ductocdai-ai${enhancedImageUrl ? '_enhanced' : ''}`,
            quality: downloadFormat === 'jpg' ? 0.95 : undefined,
        });

      } catch (error) {
        console.error('Download failed:', error);
        alert('Tải ảnh thất bại. Vui lòng thử lại.');
      } finally {
        setIsDownloading(false);
      }
  };

  const handleEnhance = async () => {
    if (!worker || !cvReady || !imageUrl) return;
    setIsEnhancing(true);
    if (enhancedImageUrl) {
        URL.revokeObjectURL(enhancedImageUrl);
        setEnhancedImageUrl(null);
    }
    try {
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        worker.postMessage({ blob, level: enhanceLevel });
    } catch (err) {
        console.error('Failed to fetch image for enhancement:', err);
        alert('Không thể tải ảnh gốc để xử lý.');
        setIsEnhancing(false);
    }
  };

  const handleUndoEnhance = () => {
      if (enhancedImageUrl) {
          URL.revokeObjectURL(enhancedImageUrl);
      }
      setEnhancedImageUrl(null);
  }

  if (!show) {
    return null;
  }

  return (
    <div 
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity duration-300 animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="image-modal-title"
    >
      <div 
        className="relative w-full max-w-4xl max-h-[90vh] bg-slate-900 rounded-lg shadow-2xl overflow-hidden animate-scaleUp flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex-grow flex items-center justify-center">
            <img 
              src={displayUrl} 
              alt="Generated image preview" 
              className="max-w-full max-h-[calc(90vh-150px)] object-contain"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-4 flex flex-col justify-end pointer-events-none">
                <p id="image-modal-title" className="text-white font-bold text-center text-sm sm:text-base drop-shadow-lg" style={{textShadow: '2px 2px 4px #000'}}>{displayText}</p>
            </div>
        </div>

        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-2 bg-black/50 text-white rounded-full hover:bg-black/80 focus:outline-none focus:ring-2 focus:ring-white transition-colors"
          aria-label="Close image viewer"
        >
          <XMarkIcon className="w-6 h-6" />
        </button>

        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[95%] max-w-2xl bg-black/60 backdrop-blur-md rounded-xl border border-white/10 shadow-lg overflow-hidden">
            <div className="flex bg-black/20">
                <button onClick={() => setActiveTab('download')} className={`flex-1 py-2 px-3 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${activeTab === 'download' ? 'bg-slate-700/50 text-yellow-300' : 'text-slate-300 hover:bg-slate-800/50'}`}>
                    <DownloadIcon className="w-4 h-4" /> Tải về
                </button>
                <button onClick={() => setActiveTab('enhance')} disabled={!cvReady} className={`flex-1 py-2 px-3 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${activeTab === 'enhance' ? 'bg-slate-700/50 text-yellow-300' : 'text-slate-300 hover:bg-slate-800/50'} disabled:opacity-50 disabled:cursor-not-allowed`}>
                    <SparklesIcon className="w-4 h-4" /> Nâng cấp AI {!cvReady && <span className='text-xs'>(Đang tải...)</span>}
                </button>
            </div>
            <div className="p-4">
                {activeTab === 'download' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-white">
                      <div className="space-y-2">
                          <h4 className="text-sm font-bold text-yellow-300 text-center sm:text-left">Độ phân giải</h4>
                          <div className="flex justify-around sm:flex-col gap-2 text-sm">
                              <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="dl-size" value="api" checked={downloadSize === 'api'} onChange={() => setDownloadSize('api')} className="accent-yellow-400" /> Gốc</label>
                              <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="dl-size" value="2k" checked={downloadSize === '2k'} onChange={() => setDownloadSize('2k')} className="accent-yellow-400" /> 2K</label>
                              <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="dl-size" value="4k" checked={downloadSize === '4k'} onChange={() => setDownloadSize('4k')} className="accent-yellow-400" /> 4K</label>
                          </div>
                      </div>
                      <div className="space-y-2">
                          <h4 className="text-sm font-bold text-yellow-300 text-center sm:text-left">Tùy chọn</h4>
                          <div className="flex flex-col gap-2 text-sm">
                              <select value={fitMode} onChange={e => setFitMode(e.target.value as FitMode)} className="bg-slate-800 border border-slate-600 rounded-md p-1.5 text-xs focus:ring-yellow-400 focus:border-yellow-400 disabled:opacity-50" disabled={downloadSize === 'api'}>
                                  <option value="fit">Căn khung: Fit (không cắt)</option>
                                  <option value="fill">Căn khung: Fill (có thể cắt)</option>
                                  <option value="smart">Căn khung: Smart Crop</option>
                              </select>
                              <div className="flex justify-around gap-2 pt-2">
                                  <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="dl-format" value="jpg" checked={downloadFormat === 'jpg'} onChange={() => setDownloadFormat('jpg')} className="accent-yellow-400" /> JPG</label>
                                  <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="dl-format" value="png" checked={downloadFormat === 'png'} onChange={() => setDownloadFormat('png')} className="accent-yellow-400" /> PNG</label>
                              </div>
                          </div>
                      </div>
                      <div className="flex flex-col justify-center items-center">
                          <button onClick={handleAdvancedDownload} disabled={isDownloading} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-yellow-500 text-slate-900 font-bold rounded-full hover:bg-yellow-400 transform hover:scale-105 transition-all shadow-lg disabled:bg-slate-500 disabled:scale-100 disabled:cursor-wait" aria-label="Download image">
                              {isDownloading ? <Spinner size="sm" /> : <DownloadIcon className="w-5 h-5" />}
                              {isDownloading ? 'Đang xử lý...' : 'Tải ảnh'}
                          </button>
                          <p className="text-xs text-slate-400 mt-2 text-center">Mẹo: 2K/4K sẽ upscale nếu cần.</p>
                      </div>
                  </div>
                )}
                {activeTab === 'enhance' && (
                  <div className="grid sm:grid-cols-3 gap-4 text-white items-center">
                    <div className="sm:col-span-2">
                      <h4 className="text-sm font-bold text-yellow-300 mb-2">Mức độ nâng cấp</h4>
                      <div className="grid grid-cols-3 gap-2 text-sm">
                          <button onClick={() => setEnhanceLevel('low')} className={`px-2 py-1.5 rounded-md transition-colors ${enhanceLevel === 'low' ? 'bg-yellow-400 text-slate-900 font-bold' : 'bg-slate-700/80 hover:bg-slate-600'}`}>Nhẹ</button>
                          <button onClick={() => setEnhanceLevel('medium')} className={`px-2 py-1.5 rounded-md transition-colors ${enhanceLevel === 'medium' ? 'bg-yellow-400 text-slate-900 font-bold' : 'bg-slate-700/80 hover:bg-slate-600'}`}>Vừa</button>
                          <button onClick={() => setEnhanceLevel('high')} className={`px-2 py-1.5 rounded-md transition-colors ${enhanceLevel === 'high' ? 'bg-yellow-400 text-slate-900 font-bold' : 'bg-slate-700/80 hover:bg-slate-600'}`}>Mạnh</button>
                      </div>
                      <p className='text-xs text-slate-400 mt-2'>Tăng chi tiết, độ nét và cân bằng sáng tối cục bộ.</p>
                    </div>
                    <div className="flex flex-col gap-2">
                        <button onClick={handleEnhance} disabled={isEnhancing} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-yellow-500 text-slate-900 font-bold rounded-full hover:bg-yellow-400 transform hover:scale-105 transition-all shadow-lg disabled:bg-slate-500 disabled:scale-100 disabled:cursor-wait">
                            {isEnhancing ? <Spinner size="sm" /> : <SparklesIcon className="w-5 h-5" />}
                            {isEnhancing ? 'Đang xử lý...' : enhancedImageUrl ? 'Áp dụng lại' : 'Áp dụng'}
                        </button>
                        {enhancedImageUrl && (
                            <div className='flex gap-2'>
                                <button onMouseDown={() => setShowOriginal(true)} onMouseUp={() => setShowOriginal(false)} onTouchStart={() => setShowOriginal(true)} onTouchEnd={() => setShowOriginal(false)} className="flex-1 text-xs py-1.5 rounded-full bg-slate-600 hover:bg-slate-500">Giữ để so sánh</button>
                                <button onClick={handleUndoEnhance} className="flex-1 text-xs py-1.5 rounded-full bg-slate-600 hover:bg-slate-500">Hoàn tác</button>
                            </div>
                        )}
                    </div>
                  </div>
                )}
            </div>
        </div>
      </div>
       <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleUp {
          from { transform: scale(0.95); opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fadeIn { animation: fadeIn 0.2s ease-out forwards; }
        .animate-scaleUp { animation: scaleUp 0.2s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default ImageModal;
