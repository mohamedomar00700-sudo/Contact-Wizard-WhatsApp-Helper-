import React, { useRef } from 'react';
import { Upload, FileSpreadsheet, FileText, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

interface Props {
  onFileUpload: (file: File) => void;
}

export const StepUpload: React.FC<Props> = ({ onFileUpload }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileUpload(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileUpload(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto">
        {/* Glow Effect behind the card */}
        <div className="absolute -inset-1 bg-gradient-to-r from-emerald-400 via-blue-500 to-purple-600 rounded-[2.5rem] blur opacity-30 animate-pulse"></div>
        
        <div className="glass-panel p-2 rounded-[2.5rem] relative">
            <div 
                className="flex flex-col items-center justify-center p-12 md:p-16 border-[3px] border-dashed border-gray-300/50 hover:border-emerald-400/50 rounded-[2rem] bg-white/40 hover:bg-white/60 transition-all duration-500 group cursor-pointer"
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
            >
                {/* Animated Icon Container */}
                <div className="relative mb-8 transform group-hover:scale-110 transition-transform duration-500">
                    <div className="absolute inset-0 bg-emerald-400 rounded-full blur-2xl opacity-20 group-hover:opacity-40 animate-pulse"></div>
                    <div className="bg-gradient-to-br from-white to-gray-50 p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/60 relative z-10">
                        <FileSpreadsheet className="w-16 h-16 text-emerald-500" strokeWidth={1.5} />
                    </div>
                    {/* Floating decorators */}
                    <motion.div 
                        animate={{ y: [0, -10, 0] }} 
                        transition={{ repeat: Infinity, duration: 3 }}
                        className="absolute -right-4 -top-2 bg-blue-500 text-white p-2 rounded-xl shadow-lg border border-white/20"
                    >
                        <FileText className="w-5 h-5" />
                    </motion.div>
                </div>

                <h3 className="text-3xl md:text-4xl font-bold text-gray-800 mb-3 bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 group-hover:from-emerald-600 group-hover:to-blue-600 transition-all">
                    ارفع ملف الإكسيل
                </h3>
                
                <p className="text-gray-500 mb-10 text-center max-w-md text-lg leading-relaxed font-medium">
                    قم بسحب وإفلات الملف هنا، أو اضغط للتصفح.
                    <br/>
                    <span className="text-sm bg-gray-100/50 px-3 py-1 rounded-full mt-2 inline-block border border-gray-200/50">
                        ندعم ملفات .xlsx و .csv
                    </span>
                </p>
                
                <input 
                    type="file" 
                    accept=".xlsx, .xls, .csv" 
                    className="hidden" 
                    ref={inputRef}
                    onChange={handleFileChange}
                />
                
                <button 
                    className="relative overflow-hidden bg-gray-900 text-white px-10 py-4 rounded-2xl font-bold text-lg flex items-center gap-3 shadow-2xl hover:shadow- emerald-500/20 group-hover:-translate-y-1 transition-all duration-300"
                >
                    <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                    <Upload className="w-6 h-6" />
                    <span>تصفح الملفات</span>
                    <Sparkles className="w-4 h-4 text-yellow-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
            </div>
        </div>
    </div>
  );
};