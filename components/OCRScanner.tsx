import React, { useState } from 'react';
import { Camera, Upload, CheckCircle, Loader } from 'lucide-react';

interface OCRScannerProps {
  onScanComplete: (text: string) => void;
}

const OCRScanner: React.FC<OCRScannerProps> = ({ onScanComplete }) => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) setImage(ev.target.result as string);
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const processImage = async () => {
    if (!image) return;
    setLoading(true);
    
    // @ts-ignore - Tesseract loaded via CDN
    const Tesseract = window.Tesseract;
    
    if (!Tesseract) {
      alert("OCR Library not loaded. Check internet connection.");
      setLoading(false);
      return;
    }

    try {
      const { data: { text } } = await Tesseract.recognize(image, 'eng', {
        logger: (m: any) => {
          if (m.status === 'recognizing text') {
            setProgress(Math.floor(m.progress * 100));
          }
        }
      });
      onScanComplete(text);
    } catch (err) {
      console.error(err);
      alert("Failed to scan image.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 max-w-2xl mx-auto">
      <h2 className="text-xl font-bold mb-4 flex items-center">
        <Camera className="mr-2 text-blue-600" /> Bill Scanner (OCR)
      </h2>
      
      {!image ? (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:bg-gray-50 transition-colors">
          <Upload className="mx-auto h-12 w-12 text-gray-400" />
          <p className="mt-2 text-gray-600">Upload a bill or take a photo</p>
          <input 
            type="file" 
            accept="image/*" 
            capture="environment"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            onChange={handleImageUpload}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <img src={image} alt="Preview" className="w-full h-64 object-contain rounded-lg bg-gray-900" />
          
          {loading ? (
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Processing...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" 
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          ) : (
            <div className="flex space-x-3">
               <button 
                onClick={processImage}
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 flex justify-center items-center"
              >
                <CheckCircle size={18} className="mr-2" /> Extract Data
              </button>
              <button 
                onClick={() => setImage(null)}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Retake
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default OCRScanner;