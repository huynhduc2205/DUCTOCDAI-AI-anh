
import React, { useState, useCallback, useRef } from 'react';
import { editImage } from './services/geminiService';
import Spinner from './components/Spinner';
import { THEME_DATA } from './data/themes';
import { UploadIcon, PhotoIcon, ExclamationTriangleIcon, SparklesIcon, DownloadIcon, TrashIcon, ArrowPathIcon, UsersIcon } from './components/Icons';
import { pLimit } from './pLimit';

type Mode = 'national' | 'wedding' | 'street';

const NATIONAL_DAY_SNIPPETS = [
  "Tự hào Việt Nam",
  "Mừng Quốc khánh 2/9",
  "Việt Nam—Yêu thương & Tự hào",
  "Độc lập – Tự do – Hạnh phúc",
  "Tổ quốc trong tim",
];

const WEDDING_SNIPPETS = [
    "Save the Date",
    "Just Married",
    "Mr. & Mrs.",
    "Happily Ever After",
    "Forever & Always",
];

const STREET_SNIPPETS = [
    "Street Vibe",
    "City Lights",
    "Urban Explorer",
    "Night Crawler",
];

const backgroundImageDataUrl = `data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/4QAiRXhpZgAATU0AKgAAAAgAAQESAAMAAAABAAEAAAAAAAD/2wBDAAIBAQIBAQICAgICAgICAwUDAwMDAwYEBAMFBwYHBwcGBwcICQsJCAgKCAcHCg0KCgsMDAwMBwkODw0MDgsMDAz/2wBDAQICAgMDAwYDAwYMCAcIDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAz/wAARCAH0A+gDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD3+iiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigA....`;

const ContactLinks: React.FC = () => {
  return (
    <div className="fixed top-4 right-4 z-50">
      <div className="relative rounded-2xl border border-white/15 bg-black/40 backdrop-blur-md shadow-xl">
        {/* viền gradient mảnh tạo cảm giác cao cấp */}
        <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-white/10" />
        <div className="p-3 sm:p-4 min-w-[240px]">
          <div className="mb-2 flex items-center gap-2">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-yellow-400" />
            <p className="text-[11px] sm:text-xs uppercase tracking-widest text-yellow-300 font-bold">
              Liên hệ
            </p>
          </div>

          <div className="space-y-2">
            {/* Link 1: Hướng dẫn */}
            <a
              href="https://www.facebook.com/huynhuc.544199/"
              target="_blank" rel="noopener"
              className="group flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-slate-100 hover:bg-white/10 hover:border-yellow-300/40 transition-colors"
              aria-label="LH: Hướng dẫn"
              title="LH: Hướng dẫn"
            >
              <div className="flex items-center gap-2">
                {/* icon nhỏ */}
                <svg viewBox="0 0 24 24" className="h-4 w-4 opacity-80 group-hover:opacity-100">
                  <path fill="currentColor" d="M12 2a10 10 0 1 0 .001 20.001A10 10 0 0 0 12 2Zm1 14h-2v-2h2v2Zm0-4h-2V6h2v6Z"/>
                </svg>
                <span className="text-sm font-medium">LH: Hướng dẫn</span>
              </div>
              {/* external arrow */}
              <svg viewBox="0 0 24 24" className="h-4 w-4 text-yellow-300 opacity-80 group-hover:translate-x-0.5 transition">
                <path fill="currentColor" d="M14 3h7v7h-2V6.414l-9.293 9.293-1.414-1.414L17.586 5H14V3Z"/>
                <path fill="currentColor" d="M5 5h6v2H7v10h10v-4h2v6H5V5Z"/>
              </svg>
            </a>

            {/* Link 2: Chụp ảnh cưới tại STUDIO */}
            <a
              href="https://www.facebook.com/thanh.huan.738690"
              target="_blank" rel="noopener"
              className="group flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-slate-100 hover:bg-white/10 hover:border-yellow-300/40 transition-colors"
              aria-label="LH: Chụp ảnh cưới tại STUDIO"
              title="LH: Chụp ảnh cưới tại STUDIO"
            >
              <div className="flex items-center gap-2">
                <svg viewBox="0 0 24 24" className="h-4 w-4 opacity-80 group-hover:opacity-100">
                  <path fill="currentColor" d="M9 3h6l1.5 2H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3L9 3Zm3 14a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"/>
                </svg>
                <span className="text-sm font-medium">LH: Chụp ảnh cưới tại STUDIO</span>
              </div>
              <svg viewBox="0 0 24 24" className="h-4 w-4 text-yellow-300 opacity-80 group-hover:translate-x-0.5 transition">
                <path fill="currentColor" d="M14 3h7v7h-2V6.414l-9.293 9.293-1.414-1.414L17.586 5H14V3Z"/>
                <path fill="currentColor" d="M5 5h6v2H7v10h10v-4h2v6H5V5Z"/>
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};


const App: React.FC = () => {
  // Common State
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedImages, setGeneratedImages] = useState<(string | 'loading' | 'error')[]>([]);
  const [selectedThemes, setSelectedThemes] = useState<string[]>([]);
  const [additionalNotes, setAdditionalNotes] = useState('');
  
  // Mode State
  const [currentMode, setCurrentMode] = useState<Mode>('national');

  // Image State
  const [originalImage, setOriginalImage] = useState<{ file: File; dataUrl: string } | null>(null); // Bride or Solo
  const [groomImage, setGroomImage] = useState<{ file: File; dataUrl: string } | null>(null);
  const brideInputRef = useRef<HTMLInputElement>(null);
  const groomInputRef = useRef<HTMLInputElement>(null);

  // National Day State
  const [isBacklightEnabled, setIsBacklightEnabled] = useState(false);

  // Wedding & Street State
  const [isCouple, setIsCouple] = useState(false);
  const [variations, setVariations] = useState(4);
  const [aspect, setAspect] = useState<'2:3'|'3:2'|'4:5'>('2:3');
  
  // Wedding-only State
  const [retouchLevel, setRetouchLevel] = useState<'light'|'medium'|'pro'>('medium');
  const [tone, setTone] = useState<'warm'|'neutral'|'cool'>('neutral');
  const [accessories, setAccessories] = useState<string[]>([]);
  const [outputK, setOutputK] = useState<2|4>(2);
  const [bgType, setBgType] = useState<'studio'|'outdoor'>('studio');
  
  // Text Overlay State
  const [selectedText, setSelectedText] = useState(NATIONAL_DAY_SNIPPETS[0]);
  const [customText, setCustomText] = useState('');

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>, target: 'original' | 'groom') => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) {
        setError("Ảnh quá lớn. Vui lòng chọn ảnh dưới 4MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageData = { file, dataUrl: e.target?.result as string };
        if (target === 'original') {
            setOriginalImage(imageData);
        } else {
            setGroomImage(imageData);
        }
        setGeneratedImages([]);
        setError(null);
      };
      reader.onerror = () => setError("Không thể đọc tệp ảnh. Vui lòng thử lại.");
      reader.readAsDataURL(file);
    }
  };
  
  const handleThemeToggle = (theme: string) => {
    setSelectedThemes(prev => {
      const isSelected = prev.includes(theme);
      if (isSelected) {
        return prev.filter(t => t !== theme);
      } else if (prev.length < 6) {
        return [...prev, theme];
      }
      return prev;
    });
  };
  
  const handleAccessoryToggle = (acc: string) => {
      setAccessories(prev => prev.includes(acc) ? prev.filter(item => item !== acc) : [...prev, acc]);
  };

  const buildWeddingPrompt = ({ theme, isCouple, retouchLevel, tone, bgType, accessories, aspect, outputK, additionalNotes }: { theme: string; isCouple: boolean; retouchLevel: 'light' | 'medium' | 'pro'; tone: 'warm' | 'neutral' | 'cool'; bgType: 'studio' | 'outdoor'; accessories: string[]; aspect: '2:3' | '3:2' | '4:5'; outputK: 2 | 4; additionalNotes: string; }): string => {
    const themeToStyleKey: { [key: string]: string } = {
        "Studio đen sang trọng": "studio_black",
        "Studio trắng Hàn Quốc": "studio_white",
        "Golden hour vườn cây": "golden_garden",
        "Film Fuji 400H màu pastel": "film_fuji",
        "Dark & Moody luxury": "dark_moody",
        "Cổ điển Việt (áo dài/voan)": "vietnam_classic",
        "Ngoại cảnh Đà Lạt mộng": "outdoor_dalat",
        "Hành lang khách sạn 5* tối giản": "hotel_lobby",
    };
    const stylePackKey = Object.keys(themeToStyleKey).find(key => theme.includes(key)) || 'studio_black';
    const styleKey = themeToStyleKey[stylePackKey];
    
    const stylePackMapping: { [key: string]: string } = {
        studio_black: "studio nền đen, ánh sáng Rembrandt/loop nhẹ, tương phản vừa, viền sáng tinh tế",
        studio_white: "studio nền trắng sạch, ánh sáng softbox dịu, high-key hiện đại, tông màu trong trẻo kiểu Hàn Quốc",
        dark_moody: "ánh sáng tối ưu, shadow sâu, highlight mềm, mood sang trọng",
        film_fuji: "giả lập film Fuji 400H, màu xanh lam – pastel đặc trưng, grain mịn rất nhẹ",
        golden_garden: "ngoại cảnh vườn, nắng cuối ngày (golden hour), bokeh lá cây",
        vietnam_classic: "áo dài trắng/đỏ, voan mỏng, phông gạch/lam gỗ cổ điển Việt",
        outdoor_dalat: "ngoại cảnh Đà Lạt mộng mơ, có sương sớm và cây thông",
        hotel_lobby: "hành lang khách sạn 5 sao tối giản, kiến trúc hiện đại",
    };

    const retouchMapping = {
        light: "retouch rất nhẹ, giữ toàn bộ lỗ chân lông/texture da",
        medium: "retouch vừa phải, mịn da tự nhiên, không plastic",
        pro: "retouch kỹ nhưng da vẫn tự nhiên, dodge & burn tinh tế, tránh quá mịn",
    };
    
    const resolution = outputK === 2 ? "2K" : "4K";

    const basePromptSolo = `Ảnh chân dung cưới phong cách nhiếp ảnh chuyên nghiệp, giữ nguyên hoàn toàn gương mặt gốc (không biến dạng, không morph), tông màu tinh tế, da người tự nhiên, ${retouchMapping[retouchLevel]}. Trang phục trang nhã (vest nam / váy cưới tối giản), bố cục cân đối, ánh sáng điện ảnh, độ sâu trường ảnh kiểu 85mm.`;
    const basePromptCouple = `Ảnh cưới cặp đôi phong cách nhiếp ảnh chuyên nghiệp, giữ nguyên hoàn toàn gương mặt gốc của cả hai (không biến dạng, không morph), tông màu tinh tế, da người tự nhiên, retouch ${retouchMapping[retouchLevel]}. Trang phục cưới thanh lịch (vest nam, váy cưới tối giản), tương tác tự nhiên (nhìn vào nhau/nhẹ nhàng mỉm cười), bố cục cân đối, ánh sáng điện ảnh êm, DOF kiểu 85mm.`;
    const basePrompt = isCouple ? basePromptCouple : basePromptSolo;

    const accessoriesPrompt = accessories.length > 0 ? `Thêm ${accessories.join(', ')} một cách tinh tế và tự nhiên.` : '';
    const contextPrompt = `Phông nền theo style: ${stylePackMapping[styleKey] || theme}, bối cảnh ${bgType}, tông màu ${tone}. Tỷ lệ khung ${aspect}, độ phân giải ${resolution}. ${accessoriesPrompt} ${additionalNotes}`;
    const negativePrompt = "Negative prompt: không thay đổi gương mặt, không đổi giới tính, không viết chữ lạ, không hoạt hình, không tranh vẽ, không 3D, không HDR gắt, không đèn viền quá mạnh, không phông nền nhiễu loạn, không méo tay/chân, không váy/vest quá rườm rà, không plastic skin, không xóa sạch texture da.";

    return `${basePrompt} ${contextPrompt} ${negativePrompt}`;
  };
  
  const buildStreetPrompt = ({ theme, aspect, additionalNotes }: { theme: string; aspect: '3:2' | '4:5'; additionalNotes: string; }): string => {
    const basePrompt = `Chỉnh ảnh chân dung theo phong cách STREET GRITTY bụi bặm, nhưng giữ nguyên 100% gương mặt gốc, không đổi giới tính, không morph. Người Việt, giữ nguyên gương mặt và vóc dáng hiện có trong ảnh. Tư thế tự nhiên, có thể đứng tựa tường hoặc thẳng người, biểu cảm “cool”. Trang phục là áo khoác denim/da, áo thun tối màu, quần jeans, giày sneaker/boot.`;
    const negativePrompt = `NEGATIVE PROMPT: Không thêm chữ/logo ngẫu nhiên, không hoạt hình/anime/3D, không HDR gắt, không méo mặt/ngón tay dư, không đổi giới tính, không phông quá rối, không làm biến dạng hoặc thay đổi gương mặt, giữ texture da tự nhiên, không plastic.`;

    const themePrompts: { [key: string]: string } = {
      "Hẻm mưa – Neon phản chiếu": "Bối cảnh: hẻm Sài Gòn đêm mưa, mặt đường ướt như gương, phản chiếu biển neon xanh/cyan và hồng/magenta. Mood: cinematic, hơi lạnh + chút cam từ sodium, desaturate nhẹ, grain medium, vignette nhẹ. Pose: đứng tựa tường gạch, nhìn lệch camera, tay trong túi áo khoác denim. Lens: 35mm, DOF vừa, rim light từ biển neon phía sau.",
      "Dưới cầu vượt – Khói bụi & sodium": "Bối cảnh: dưới cầu vượt bê tông, đèn đường sodium vàng cam, khói/bụi mỏng. Mood: ấm + bụi bặm, contrast vừa, flare nhẹ, bề mặt asphalt có loang ẩm. Pose: bước chậm qua khung, bóng đổ dài, góc chụp hơi thấp. Lens: 35mm/50mm, backlight + fill nhẹ phía trước.",
      "Rooftop lúc hoàng hôn": "Bối cảnh: sân thượng (rooftop) nhìn xuống đô thị, biển hiệu xa xa, gió nhẹ. Mood: golden hour chuyển sang xanh tím, desaturate nhẹ, grain tinh tế. Pose: đứng cạnh lan can, gió hất áo khoác, nhìn xa horizonte. Lens: 50mm, DOF vừa, rim mảnh quanh tóc và vai.",
      "Ga tàu/bến xe cũ – Film vibe": "Bối cảnh: ga tàu/bến xe cũ, bảng giờ mờ, vài bóng đèn tuýp cũ. Mood: film-like, hơi xanh lá/teal + vàng, grain medium, chút bụi trong không khí. Pose: ngồi trên ghế băng kim loại, cúi nhẹ, ánh mắt nghiêm. Lens: 50mm, ánh sáng trên cao, bóng đổ mềm.",
      "Xưởng bỏ hoang – Ánh xiên mạnh": "Bối cảnh: nhà kho/xưởng bỏ hoang, tường sơn bong, vệt nắng xiên qua cửa sổ vỡ. Mood: moody, contrast rõ nhưng không gắt, hạt bụi bay trong tia nắng. Pose: đứng giữa vệt sáng, silhouette rõ viền, mặt vẫn sáng đủ thấy chi tiết. Lens: 35mm, rim mạnh phía sau + fill nhẹ phía trước."
    };
    
    const selectedThemePrompt = themePrompts[theme as keyof typeof themePrompts] || theme;
    const outputPrompt = `OUTPUT: 4K, aspect ${aspect}.`;

    return `${basePrompt} SCENE & STYLE: ${selectedThemePrompt} ${outputPrompt} ${additionalNotes} ${negativePrompt}`;
  };

  const handleGenerate = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const limit = pLimit(3);

    try {
        let tasks: Promise<string>[];

        switch (currentMode) {
            case 'wedding': {
                const hasBride = !!originalImage;
                const hasGroom = !!groomImage;

                if (!hasBride || (isCouple && !hasGroom)) {
                     setError("Vui lòng tải lên đủ ảnh cho cô dâu và chú rể.");
                     setIsLoading(false);
                     return;
                }
                 if (selectedThemes.length === 0) {
                     setError("Vui lòng chọn ít nhất một phong cách cưới.");
                     setIsLoading(false);
                     return;
                }
                
                const imagesToProcess = [originalImage];
                if (isCouple && groomImage) {
                    imagesToProcess.push(groomImage);
                }

                const totalImages = selectedThemes.length * variations;
                setGeneratedImages(Array(totalImages).fill('loading'));

                tasks = selectedThemes.flatMap(theme => 
                    Array(variations).fill(0).map(() => 
                        limit(async () => {
                            const fullPrompt = buildWeddingPrompt({ theme, isCouple, retouchLevel, tone, bgType, accessories, aspect, outputK, additionalNotes });
                            const imagePayload = imagesToProcess.map(img => ({
                                base64ImageData: img!.dataUrl.split(',')[1],
                                mimeType: img!.file.type,
                            }));
                            return editImage(imagePayload, fullPrompt);
                        })
                    )
                );
                break;
            }
            case 'street': {
                if (!originalImage || selectedThemes.length === 0) {
                    setError("Vui lòng tải lên ảnh và chọn ít nhất một phong cách.");
                    setIsLoading(false);
                    return;
                }
                const totalImages = selectedThemes.length * variations;
                setGeneratedImages(Array(totalImages).fill('loading'));

                tasks = selectedThemes.flatMap(theme => 
                    Array(variations).fill(0).map(() => 
                        limit(async () => {
                            const fullPrompt = buildStreetPrompt({ theme, aspect: aspect === '2:3' ? '4:5' : aspect, additionalNotes });
                            const base64Data = originalImage.dataUrl.split(',')[1];
                            const mimeType = originalImage.file.type;
                            return editImage([{ base64ImageData: base64Data, mimeType }], fullPrompt);
                        })
                    )
                );
                break;
            }
            case 'national':
            default: {
                if (!originalImage || selectedThemes.length === 0) {
                    setError("Vui lòng tải lên ảnh và chọn ít nhất một ý tưởng.");
                    setIsLoading(false);
                    return;
                }
                setGeneratedImages(Array(selectedThemes.length).fill('loading'));

                const basePrompt = `Ảnh chân dung người Việt Nam, giữ nguyên hoàn toàn gương mặt gốc. Tạo nền và không khí cho ngày lễ Quốc khánh Việt Nam 2/9 với tông màu chủ đạo đỏ sẫm (#7A1E1E) và vàng (#FFCD00) một cách trang trọng. Phía sau có thể có một ngôi sao vàng lớn mờ ảo. Phong cách là sự kết hợp giữa ảnh thật và poster đồ họa tối giản, sắc nét. Bố cục cần rõ ràng, chừa không gian trống hợp lý để thêm văn bản sau này.`;
                const negativePrompt = `Negative prompt: không làm biến dạng hoặc thay đổi gương mặt, không thay đổi giới tính, không thêm bất kỳ chữ nào, tránh các chi tiết rườm rà, rối mắt.`;
                const backlightPrompt = isBacklightEnabled ? "Thêm hiệu ứng ánh sáng ngược nắng (backlight) nhẹ nhàng, ấm áp từ phía sau chủ thể, tạo ra viền sáng tinh tế." : "";

                tasks = selectedThemes.map(theme => limit(() => {
                    const fullPrompt = `${basePrompt}. Thêm chi tiết cho ý tưởng sau: "${theme}". ${additionalNotes}. ${backlightPrompt} ${negativePrompt}`;
                    const base64Data = originalImage.dataUrl.split(',')[1];
                    const mimeType = originalImage.file.type;
                    return editImage([{ base64ImageData: base64Data, mimeType: mimeType }], fullPrompt);
                }));
                break;
            }
        }

        const results = await Promise.allSettled(tasks);
        const finalImages = results.map(res => res.status === 'fulfilled' ? res.value : 'error');
        setGeneratedImages(finalImages);

    } catch (err) {
      console.error(err);
      setError('An unexpected error occurred during generation.');
      setGeneratedImages([]);
    } finally {
      setIsLoading(false);
    }
  }, [originalImage, groomImage, selectedThemes, additionalNotes, isBacklightEnabled, currentMode, isCouple, variations, retouchLevel, tone, accessories, aspect, outputK, bgType]);
  
  const handleDownload = (imageUrl: string) => {
      const link = document.createElement('a');
      link.href = imageUrl;
      link.download = `avatar-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };
  
  const handleModeChange = (newMode: Mode) => {
    if (newMode === currentMode) return;
    
    setCurrentMode(newMode);
    
    // Reset all shared/mode-specific state
    setSelectedThemes([]);
    setGeneratedImages([]);
    setOriginalImage(null);
    setGroomImage(null);
    setIsCouple(false);
    setError(null);
    setAdditionalNotes('');
    
    // Reset states to default based on new mode
    if (newMode === 'wedding') {
        setVariations(4);
        setRetouchLevel('medium');
        setTone('neutral');
        setAccessories([]);
        setAspect('2:3');
        setOutputK(2);
        setBgType('studio');
        setSelectedText(WEDDING_SNIPPETS[0]);
    } else if (newMode === 'national') {
        setIsBacklightEnabled(false);
        setSelectedText(NATIONAL_DAY_SNIPPETS[0]);
    } else if (newMode === 'street') {
        setVariations(4);
        setAspect('4:5'); // Default street aspect ratio
        setSelectedText(STREET_SNIPPETS[0]);
    }
  };
  
  const getCurrentSnippets = () => {
    switch (currentMode) {
        case 'wedding': return WEDDING_SNIPPETS;
        case 'street': return STREET_SNIPPETS;
        case 'national':
        default: return NATIONAL_DAY_SNIPPETS;
    }
  };
  
  const displayText = customText || selectedText;
  const themeGroupsToShow = THEME_DATA.groups.filter(g => {
    const groupName = g.name.toLowerCase();
    if (currentMode === 'wedding') return groupName.includes('wedding');
    if (currentMode === 'street') return groupName.includes('street');
    if (currentMode === 'national') return !groupName.includes('wedding') && !groupName.includes('street');
    return false;
  });

  const Uploader = ({ title, image, onUploadClick, onFileChange, fileInputRef } : any) => (
    <div className='relative'>
        <div 
            className="relative w-full aspect-[4/3] bg-slate-800/50 rounded-lg border-2 border-dashed border-slate-500 flex flex-col items-center justify-center text-slate-400 cursor-pointer hover:bg-slate-700/50 hover:border-yellow-400 transition-colors"
            onClick={onUploadClick}
        >
            <input type="file" accept="image/jpeg,image/png,image/webp" ref={fileInputRef} onChange={onFileChange} className="hidden" />
            {image ? (
                <img src={image.dataUrl} alt="Preview" className="w-full h-full object-cover rounded-md" />
            ) : (
                <div className='text-center'>
                    <UploadIcon className="w-10 h-10 mb-2 mx-auto" />
                    <p className="font-semibold text-sm">{title}</p>
                    <p className="text-xs">Dưới 4MB</p>
                </div>
            )}
        </div>
        {image && (
             <button onClick={onUploadClick} className="w-full mt-2 flex items-center justify-center gap-2 text-sm py-2 px-4 rounded-md bg-slate-600 hover:bg-slate-500 transition-colors">
                <ArrowPathIcon className="w-4 h-4" />
                Đổi ảnh
            </button>
        )}
    </div>
  );

  const renderControls = () => {
    switch(currentMode) {
        case 'wedding':
            return (
                <>
                <div>
                    <h2 className="text-xl font-bold text-yellow-300 mb-3">1. Tải ảnh</h2>
                      <label htmlFor="couple-toggle" className="flex items-center justify-between cursor-pointer mb-4 p-3 bg-slate-900/50 rounded-lg">
                        <span className="text-slate-200 flex items-center gap-2"><UsersIcon className="w-5 h-5"/>Ảnh cặp đôi</span>
                        <div className="relative">
                            <input type="checkbox" id="couple-toggle" className="sr-only" checked={isCouple} onChange={(e) => setIsCouple(e.target.checked)} />
                            <div className="block bg-slate-600 w-14 h-8 rounded-full"></div>
                            <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${isCouple ? 'translate-x-6 bg-yellow-400' : ''}`}></div>
                        </div>
                    </label>
                    <div className={`grid gap-4 ${isCouple ? 'grid-cols-2' : 'grid-cols-1'}`}>
                        <Uploader title={isCouple ? "Ảnh cô dâu" : "Ảnh của bạn"} image={originalImage} onUploadClick={() => brideInputRef.current?.click()} onFileChange={(e: any) => handleFileChange(e, 'original')} fileInputRef={brideInputRef} />
                        {isCouple && <Uploader title="Ảnh chú rể" image={groomImage} onUploadClick={() => groomInputRef.current?.click()} onFileChange={(e: any) => handleFileChange(e, 'groom')} fileInputRef={groomInputRef} />}
                    </div>
                </div>

                <div>
                    <div className="flex justify-between items-baseline">
                        <h2 className="text-xl font-bold text-yellow-300 mb-3">2. Chọn phong cách</h2>
                        <span className="text-sm font-medium text-yellow-300 bg-yellow-900/50 px-2 py-1 rounded-full">{selectedThemes.length}/6</span>
                    </div>
                    <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
                        {themeGroupsToShow.map(group => (
                            <div key={group.name} className="flex flex-wrap gap-2">
                                {group.items.map(item => (
                                    <button key={item} onClick={() => handleThemeToggle(item)} className={`px-3 py-1.5 text-sm rounded-full transition-all duration-200 ${selectedThemes.includes(item) ? 'bg-yellow-400 text-slate-900 font-bold ring-2 ring-yellow-200' : 'bg-slate-700/80 text-slate-200 hover:bg-slate-600'}`}>{item}</button>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
                <div>
                      <h2 className="text-xl font-bold text-yellow-300 mb-3">3. Tinh chỉnh</h2>
                      <div className='space-y-4'>
                        <div className='flex justify-between items-center'>
                              <label htmlFor="variations-slider" className="text-slate-200">Số biến thể / kiểu</label>
                              <span className='font-bold text-yellow-400'>{variations}</span>
                        </div>
                        <input id="variations-slider" type="range" min="1" max="8" value={variations} onChange={e => setVariations(parseInt(e.target.value, 10))} className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-yellow-500"/>
                        
                        <div>
                            <h4 className='text-slate-200 mb-2'>Tông màu</h4>
                            <div className='flex gap-2'>
                                {[ {label: 'Ấm', value: 'warm'}, {label: 'Trung tính', value: 'neutral'}, {label: 'Mát', value: 'cool'} ].map(({label, value}) => <button key={value} onClick={() => setTone(value as any)} className={`px-3 py-1.5 text-sm rounded-full transition-all duration-200 flex-1 ${tone === value ? 'bg-yellow-400 text-slate-900 font-bold' : 'bg-slate-700/80 hover:bg-slate-600'}`}>{label}</button>)}
                            </div>
                        </div>
                        <div>
                            <h4 className='text-slate-200 mb-2'>Chỉnh sửa da</h4>
                            <div className='flex gap-2'>
                                {[ {label: 'Nhẹ', value: 'light'}, {label: 'Vừa', value: 'medium'}, {label: 'Kỹ', value: 'pro'} ].map(({label, value}) => <button key={value} onClick={() => setRetouchLevel(value as any)} className={`px-3 py-1.5 text-sm rounded-full transition-all duration-200 flex-1 ${retouchLevel === value ? 'bg-yellow-400 text-slate-900 font-bold' : 'bg-slate-700/80 hover:bg-slate-600'}`}>{label}</button>)}
                            </div>
                        </div>
                        <div>
                            <h4 className='text-slate-200 mb-2'>Bối cảnh</h4>
                            <div className='flex gap-2'>
                                {[ {label: 'Studio', value: 'studio'}, {label: 'Ngoại cảnh', value: 'outdoor'} ].map(({label, value}) => <button key={value} onClick={() => setBgType(value as any)} className={`px-3 py-1.5 text-sm rounded-full transition-all duration-200 flex-1 ${bgType === value ? 'bg-yellow-400 text-slate-900 font-bold' : 'bg-slate-700/80 hover:bg-slate-600'}`}>{label}</button>)}
                            </div>
                        </div>
                        <div>
                            <h4 className='text-slate-200 mb-2'>Tỷ lệ khung</h4>
                            <div className='flex gap-2'>
                                {[ {label: '2:3', value: '2:3'}, {label: '3:2', value: '3:2'}, {label: '4:5', value: '4:5'} ].map(({label, value}) => <button key={value} onClick={() => setAspect(value as any)} className={`px-3 py-1.5 text-sm rounded-full transition-all duration-200 flex-1 ${aspect === value ? 'bg-yellow-400 text-slate-900 font-bold' : 'bg-slate-700/80 hover:bg-slate-600'}`}>{label}</button>)}
                            </div>
                        </div>
                        <div>
                            <h4 className='text-slate-200 mb-2'>Độ phân giải</h4>
                            <div className='flex gap-2'>
                                {[ {label: '2K', value: 2}, {label: '4K', value: 4} ].map(({label, value}) => <button key={value} onClick={() => setOutputK(value as any)} className={`px-3 py-1.5 text-sm rounded-full transition-all duration-200 flex-1 ${outputK === value ? 'bg-yellow-400 text-slate-900 font-bold' : 'bg-slate-700/80 hover:bg-slate-600'}`}>{label}</button>)}
                            </div>
                        </div>
                        <div>
                            <h4 className='text-slate-200 mb-2'>Phụ kiện</h4>
                            <div className='flex flex-wrap gap-2'>
                            {['Bó hoa', 'Khăn voan', 'Đèn đom đóm'].map(acc => <button key={acc} onClick={() => handleAccessoryToggle(acc)} className={`px-3 py-1.5 text-sm rounded-full transition-all duration-200 ${accessories.includes(acc) ? 'bg-yellow-400 text-slate-900 font-bold' : 'bg-slate-700/80 hover:bg-slate-600'}`}>{acc}</button>)}
                            </div>
                        </div>
                        <textarea value={additionalNotes} onChange={(e) => setAdditionalNotes(e.target.value)} placeholder="Ghi chú thêm..." className="w-full p-2 rounded-lg bg-slate-900/70 border border-slate-700 focus:ring-2 focus:ring-yellow-500 focus:outline-none transition-all duration-300 text-slate-300 text-sm" rows={2}/>
                      </div>
                </div>
                </>
            );
        case 'street':
            return (
                 <>
                    <div>
                        <h2 className="text-xl font-bold text-yellow-300 mb-3">1. Tải ảnh của bạn</h2>
                        <Uploader title="Nhấn để tải ảnh lên" image={originalImage} onUploadClick={() => brideInputRef.current?.click()} onFileChange={(e: any) => handleFileChange(e, 'original')} fileInputRef={brideInputRef}/>
                    </div>
                    <div>
                        <div className="flex justify-between items-baseline">
                            <h2 className="text-xl font-bold text-yellow-300 mb-3">2. Chọn phong cách</h2>
                             <span className="text-sm font-medium text-yellow-300 bg-yellow-900/50 px-2 py-1 rounded-full">{selectedThemes.length}/5</span>
                        </div>
                        <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
                            {themeGroupsToShow.map(group => (
                                <div key={group.name} className="flex flex-wrap gap-2">
                                    {group.items.map(item => (
                                        <button key={item} onClick={() => handleThemeToggle(item)} className={`px-3 py-1.5 text-sm rounded-full transition-all duration-200 ${selectedThemes.includes(item) ? 'bg-yellow-400 text-slate-900 font-bold ring-2 ring-yellow-200' : 'bg-slate-700/80 text-slate-200 hover:bg-slate-600'}`}>{item}</button>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>
                    <div>
                         <h2 className="text-xl font-bold text-yellow-300 mb-3">3. Tinh chỉnh</h2>
                         <div className='space-y-4'>
                            <div className='flex justify-between items-center'>
                                  <label htmlFor="variations-slider" className="text-slate-200">Số biến thể / kiểu</label>
                                  <span className='font-bold text-yellow-400'>{variations}</span>
                            </div>
                            <input id="variations-slider" type="range" min="1" max="8" value={variations} onChange={e => setVariations(parseInt(e.target.value, 10))} className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-yellow-500"/>
                             <div>
                                <h4 className='text-slate-200 mb-2'>Tỷ lệ khung</h4>
                                <div className='flex gap-2'>
                                    {[ {label: '3:2 (Ngang)', value: '3:2'}, {label: '4:5 (Dọc)', value: '4:5'} ].map(({label, value}) => <button key={value} onClick={() => setAspect(value as any)} className={`px-3 py-1.5 text-sm rounded-full transition-all duration-200 flex-1 ${aspect === value ? 'bg-yellow-400 text-slate-900 font-bold' : 'bg-slate-700/80 hover:bg-slate-600'}`}>{label}</button>)}
                                </div>
                            </div>
                            <textarea value={additionalNotes} onChange={(e) => setAdditionalNotes(e.target.value)} placeholder="Ghi chú thêm..." className="w-full p-2 rounded-lg bg-slate-900/70 border border-slate-700 focus:ring-2 focus:ring-yellow-500 focus:outline-none transition-all duration-300 text-slate-300 text-sm" rows={2}/>
                         </div>
                    </div>
                </>
            );
        case 'national':
        default:
            return (
                 <>
                    <div>
                        <h2 className="text-xl font-bold text-yellow-300 mb-3">1. Tải ảnh của bạn</h2>
                        <Uploader title="Nhấn để tải ảnh lên" image={originalImage} onUploadClick={() => brideInputRef.current?.click()} onFileChange={(e: any) => handleFileChange(e, 'original')} fileInputRef={brideInputRef}/>
                    </div>
                    <div>
                        <div className="flex justify-between items-baseline">
                            <h2 className="text-xl font-bold text-yellow-300 mb-3">2. Chọn ý tưởng</h2>
                            <span className="text-sm font-medium text-yellow-300 bg-yellow-900/50 px-2 py-1 rounded-full">{selectedThemes.length}/6</span>
                        </div>
                        <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
                        {themeGroupsToShow.map(group => (
                            <div key={group.name}>
                                <h3 className="font-bold text-slate-300 mb-2">{group.name}</h3>
                                <div className="flex flex-wrap gap-2">
                                    {group.items.map(item => (
                                        <button key={item} onClick={() => handleThemeToggle(item)} className={`px-3 py-1.5 text-sm rounded-full transition-all duration-200 ${selectedThemes.includes(item) ? 'bg-yellow-400 text-slate-900 font-bold ring-2 ring-yellow-200' : 'bg-slate-700/80 text-slate-200 hover:bg-slate-600'}`}>{item}</button>
                                    ))}
                                </div>
                            </div>
                        ))}
                        </div>
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-yellow-300 mb-3">3. Tinh chỉnh (tùy chọn)</h2>
                        <textarea value={additionalNotes} onChange={(e) => setAdditionalNotes(e.target.value)} placeholder="Ghi chú thêm, VD: tông màu ấm, hoài cổ..." className="w-full p-2 rounded-lg bg-slate-900/70 border border-slate-700 focus:ring-2 focus:ring-yellow-500 focus:outline-none transition-all duration-300 text-slate-300 text-sm mb-4" rows={2}/>
                        <label htmlFor="backlight-toggle" className="flex items-center justify-between cursor-pointer">
                        <span className="text-slate-200">Hiệu ứng ngược nắng</span>
                            <div className="relative">
                                <input type="checkbox" id="backlight-toggle" className="sr-only" checked={isBacklightEnabled} onChange={(e) => setIsBacklightEnabled(e.target.checked)} />
                                <div className="block bg-slate-600 w-14 h-8 rounded-full"></div>
                                <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${isBacklightEnabled ? 'translate-x-6 bg-yellow-400' : ''}`}></div>
                            </div>
                        </label>
                    </div>
                </>
            );
    }
  }

  const getHeaderText = () => {
    switch(currentMode) {
        case 'wedding': return { title: 'Ảnh Cưới AI', subtitle: 'Tạo ảnh cưới chuyên nghiệp từ ảnh của bạn' };
        case 'street': return { title: 'Street Gritty AI', subtitle: 'Tạo ảnh chân dung đường phố bụi bặm' };
        case 'national':
        default: return { title: 'Tự Hào Việt Nam', subtitle: 'Tạo avatar yêu nước chỉ với vài bước đơn giản' };
    }
  }
  
  const headerText = getHeaderText();

  return (
    <div className="min-h-screen bg-[#111827] text-white p-4 sm:p-6 md:p-8 relative overflow-hidden">
        <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{backgroundImage: `url("${backgroundImageDataUrl}")`, zIndex: 0}}>
        </div>
        <div className="absolute inset-0 bg-black/70" style={{ zIndex: 0 }}></div>

        <ContactLinks />

        <p className="absolute top-4 left-4 sm:top-6 sm:left-6 text-white font-bold text-lg z-20" style={{textShadow: '1px 1px 3px rgba(0,0,0,0.8)'}}>
            Ductocdai
        </p>

        <div className="relative z-10">
            <header className="w-full max-w-7xl mx-auto text-center mb-8">
                <h1 className="text-4xl sm:text-6xl font-black text-yellow-300 tracking-wide" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>
                {headerText.title}
                </h1>
                <p className="text-slate-200 mt-2 text-lg">{headerText.subtitle}</p>
            </header>

            <main className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-8">
                <div className="lg:col-span-2 bg-black/30 backdrop-blur-sm rounded-2xl p-6 shadow-2xl ring-1 ring-white/20 flex flex-col space-y-6 h-fit">
                    
                    {/* Mode Toggle */}
                    <div className="grid grid-cols-3 gap-1 p-1 bg-slate-900/50 rounded-full">
                        <button onClick={() => handleModeChange('national')} className={`px-2 py-2 text-xs sm:text-sm font-bold rounded-full transition-colors ${currentMode === 'national' ? 'bg-yellow-500 text-slate-900' : 'bg-transparent text-slate-300 hover:bg-slate-700'}`}>Quốc Khánh 2/9</button>
                        <button onClick={() => handleModeChange('wedding')} className={`px-2 py-2 text-xs sm:text-sm font-bold rounded-full transition-colors ${currentMode === 'wedding' ? 'bg-yellow-500 text-slate-900' : 'bg-transparent text-slate-300 hover:bg-slate-700'}`}>Ảnh Cưới AI</button>
                        <button onClick={() => handleModeChange('street')} className={`px-2 py-2 text-xs sm:text-sm font-bold rounded-full transition-colors ${currentMode === 'street' ? 'bg-yellow-500 text-slate-900' : 'bg-transparent text-slate-300 hover:bg-slate-700'}`}>Street Gritty</button>
                    </div>

                    {/* Controls */}
                    {renderControls()}
                    
                    <button
                        onClick={handleGenerate}
                        disabled={isLoading || selectedThemes.length === 0 || (!originalImage) || (currentMode === 'wedding' && isCouple && !groomImage)}
                        className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-lg bg-yellow-500 hover:bg-yellow-400 disabled:bg-slate-600 disabled:cursor-not-allowed text-slate-900 font-bold text-lg transition-all duration-300 transform hover:scale-105 disabled:scale-100 shadow-lg shadow-yellow-500/30"
                    >
                        {isLoading ? ( <> <Spinner /> Đang tạo... </> ) : ( <> <SparklesIcon className="w-6 h-6" /> Tạo ảnh </>)}
                    </button>
                </div>

                <div className="lg:col-span-3 bg-black/30 backdrop-blur-sm rounded-2xl p-6 shadow-2xl ring-1 ring-white/20">
                     <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
                        <h2 className="text-2xl font-bold text-yellow-300">Kết quả</h2>
                        <div className="flex flex-col gap-2 w-full sm:w-auto">
                            <label htmlFor="text-snippet" className="text-sm text-slate-300">Chọn câu chữ:</label>
                            <select id="text-snippet" value={selectedText} onChange={(e) => {setSelectedText(e.target.value); setCustomText('');}} className="bg-slate-900/70 border border-slate-700 rounded-md py-1 px-2 text-sm focus:ring-2 focus:ring-yellow-500 focus:outline-none w-full">
                                {getCurrentSnippets().map(text => <option key={text} value={text}>{text}</option>)}
                            </select>
                             <input type="text" value={customText} onChange={(e) => setCustomText(e.target.value)} placeholder="Hoặc nhập câu chữ của bạn..." className="w-full mt-2 p-2 rounded-lg bg-slate-900/70 border border-slate-700 focus:ring-2 focus:ring-yellow-500 focus:outline-none transition-all duration-300 text-slate-300 text-sm"/>
                        </div>
                    </div>
                    
                    {generatedImages.length === 0 && !error && (
                        <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 border-2 border-dashed border-slate-600 rounded-lg min-h-[400px]">
                            <PhotoIcon className="w-16 h-16 mx-auto mb-4" />
                            <p className="text-lg font-medium">Ảnh của bạn sẽ hiện ở đây</p>
                        </div>
                    )}

                    {error && (
                        <div className="h-full flex flex-col items-center justify-center text-center text-red-400 p-4 border-2 border-dashed border-red-500/50 bg-red-900/20 rounded-lg min-h-[400px]">
                            <ExclamationTriangleIcon className="w-12 h-12 mx-auto mb-4" />
                            <p className="font-bold">Tạo ảnh thất bại</p>
                            <p className="text-sm mt-2">{error}</p>
                        </div>
                    )}
                    
                    {generatedImages.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                            {generatedImages.map((img, index) => (
                                <div key={index} className="aspect-square bg-slate-900 rounded-lg flex items-center justify-center relative group overflow-hidden">
                                    {img === 'loading' && <Spinner size="lg" />}
                                    {img === 'error' && <div className="text-red-400 text-center p-2"><ExclamationTriangleIcon className="w-8 h-8 mx-auto mb-2" /><p className="text-xs font-semibold">Lỗi</p></div>}
                                    {img !== 'loading' && img !== 'error' && (
                                        <>
                                            <img src={img} alt={`Generated image ${index + 1}`} className="w-full h-full object-cover" />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-2 flex flex-col justify-end">
                                                <p className="text-white font-bold text-center text-lg drop-shadow-lg" style={{textShadow: '2px 2px 4px #000'}}>{displayText}</p>
                                            </div>
                                            <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                                <button onClick={() => handleDownload(img)} className="p-3 bg-yellow-500 text-slate-900 rounded-full hover:bg-yellow-400 transform hover:scale-110 transition-transform">
                                                    <DownloadIcon className="w-6 h-6" />
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            ))}
                             <div className="aspect-square rounded-lg flex items-center justify-center p-4">
                                <button onClick={() => setGeneratedImages([])} className="flex flex-col items-center justify-center gap-2 text-slate-400 hover:text-white transition-colors">
                                    <TrashIcon className="w-8 h-8" />
                                    <span className="text-sm font-semibold">Xóa kết quả</span>
                                </button>
                             </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    </div>
  );
};

export default App;
