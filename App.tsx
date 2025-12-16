import React, { useState } from 'react';
import { Step, RawRow, ColumnMapping, ProcessedContact } from './types';
import { StepUpload } from './components/StepUpload';
import { StepMapping } from './components/StepMapping';
import { StepPreview } from './components/StepPreview';
import { parseExcelFile, detectColumns } from './utils/excelParser';
import { Users, FileSpreadsheet, Settings2, Share2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function App() {
  const [step, setStep] = useState<Step>(Step.UPLOAD);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<RawRow[]>([]);
  const [mapping, setMapping] = useState<ColumnMapping>({ name: '', phone: '', email: '' });
  const [defaultCountryCode, setDefaultCountryCode] = useState<string>('20');

  const handleFileUpload = async (file: File) => {
    try {
      const { headers, data } = await parseExcelFile(file);
      setHeaders(headers);
      setRawRows(data);
      
      const detected = detectColumns(headers, data);
      setMapping({
        name: detected.name || '',
        phone: detected.phone || '',
        email: detected.email || ''
      });
      
      setStep(Step.MAPPING);
    } catch (error) {
      console.error("Error parsing file", error);
      alert("حدث خطأ في قراءة الملف. تأكد أن الملف سليم.");
    }
  };

  const processContacts = (): ProcessedContact[] => {
    return rawRows.map((row, idx) => {
      const name = String(row[mapping.name] || '').trim();
      const phone = String(row[mapping.phone] || '').trim();
      const email = String(row[mapping.email] || '').trim();
      
      // Clean non-numeric characters except +
      let cleanPhone = phone.replace(/[^\d+]/g, '');

      // Check if it already has an international code (starts with + or 00)
      if (cleanPhone.startsWith('00')) {
        cleanPhone = '+' + cleanPhone.substring(2);
      } 
      else if (!cleanPhone.startsWith('+')) {
        
        // --- FIX: Check if country code is already present without + ---
        
        // Case A: Egypt format starting with 20 (e.g. 2010xxxxxxx -> 12 digits)
        if (cleanPhone.startsWith('20') && cleanPhone.length === 12) {
             cleanPhone = '+' + cleanPhone;
        }
        // Case B: Saudi format starting with 966 (e.g. 9665xxxxxxxx -> 12 digits)
        else if (cleanPhone.startsWith('966') && cleanPhone.length === 12) {
             cleanPhone = '+' + cleanPhone;
        }
        else {
            // Prepare national number (remove leading zero)
            let nationalNumber = cleanPhone;
            if (nationalNumber.startsWith('0')) {
              nationalNumber = nationalNumber.substring(1);
            }

            // --- SMART DETECTION LOGIC ---
            
            // Rule 1: Egypt (Starts with 10, 11, 12, 15 and length is 10 digits without leading zero)
            // Original: 010xxxxxxx (11 digits) -> National: 10xxxxxxx (10 digits)
            const isEgypt = nationalNumber.length === 10 && ['10', '11', '12', '15'].some(p => nationalNumber.startsWith(p));
            
            // Rule 2: Saudi Arabia (Starts with 5 and length is 9 digits without leading zero)
            // Original: 05xxxxxxxx (10 digits) -> National: 5xxxxxxxx (9 digits)
            const isSaudi = nationalNumber.length === 9 && nationalNumber.startsWith('5');

            if (isEgypt) {
              cleanPhone = `+20${nationalNumber}`;
            } else if (isSaudi) {
              cleanPhone = `+966${nationalNumber}`;
            } else {
              // Fallback to default user selection if length > 0
              if (nationalNumber.length > 0) {
                 cleanPhone = `+${defaultCountryCode}${nationalNumber}`;
              }
            }
        }
      }

      const isValid = cleanPhone.replace(/\D/g, '').length >= 8;

      return {
        id: `c-${idx}`,
        originalName: name,
        originalPhone: phone,
        originalEmail: email,
        formattedName: name, 
        formattedPhone: cleanPhone, 
        formattedEmail: email,
        isValidPhone: isValid
      };
    });
  };

  const [processedData, setProcessedData] = useState<ProcessedContact[]>([]);

  const handleConfirmMapping = () => {
    const data = processContacts();
    setProcessedData(data);
    setStep(Step.PREVIEW);
  };

  const handleReset = () => {
    setStep(Step.UPLOAD);
    setRawRows([]);
    setHeaders([]);
    setProcessedData([]);
  };

  const steps = [
    { id: Step.UPLOAD, label: 'رفع الملف', icon: FileSpreadsheet },
    { id: Step.MAPPING, label: 'تجهيز البيانات', icon: Settings2 },
    { id: Step.PREVIEW, label: 'المعاينة والتحميل', icon: Share2 }
  ];

  return (
    <div className="min-h-screen text-gray-800 font-[Cairo] relative overflow-hidden flex flex-col">
      
      {/* Animated Mesh Background */}
      <div className="mesh-bg">
        <div className="mesh-blob blob-1"></div>
        <div className="mesh-blob blob-2"></div>
        <div className="mesh-blob blob-3"></div>
      </div>

      {/* Floating Header */}
      <header className="fixed top-0 left-0 right-0 z-50 px-4 py-4">
        <div className="glass-panel mx-auto max-w-6xl rounded-2xl px-6 py-3 flex items-center justify-between shadow-lg shadow-black/5">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-emerald-500 to-teal-500 p-2 rounded-xl text-white shadow-lg shadow-emerald-500/20">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-none text-gray-900">معالج جهات الاتصال</h1>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2 text-xs font-bold text-gray-500 bg-gray-100/50 px-3 py-1 rounded-full border border-gray-200/50">
             <Sparkles className="w-3 h-3 text-amber-500" />
             الإصدار الاحترافي
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow container mx-auto px-4 pt-32 pb-12 relative z-10 flex flex-col items-center">
        
        {/* Modern Stepper */}
        <div className="w-full max-w-3xl mb-16 relative">
          <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200/30 rounded-full -translate-y-1/2 backdrop-blur-sm"></div>
          <div className="absolute top-1/2 left-0 h-1 bg-gradient-to-r from-emerald-400 to-blue-500 rounded-full -translate-y-1/2 transition-all duration-700 ease-out"
               style={{ width: `${(step / 2) * 100}%` }}></div>
          
          <div className="relative flex justify-between w-full">
            {steps.map((s, idx) => {
              const isActive = step >= s.id;
              const isCurrent = step === s.id;
              const Icon = s.icon;
              
              return (
                <div key={s.id} className="flex flex-col items-center group cursor-default">
                  <motion.div 
                    initial={false}
                    animate={{ 
                      scale: isCurrent ? 1.1 : 1,
                      backgroundColor: isActive ? '#fff' : 'rgba(255,255,255,0.4)'
                    }}
                    className={`
                      w-12 h-12 rounded-2xl flex items-center justify-center 
                      shadow-[0_8px_16px_rgba(0,0,0,0.1)] border-2 transition-all duration-500 relative z-10
                      ${isActive ? 'border-emerald-500 text-emerald-600' : 'border-white text-gray-400'}
                    `}
                  >
                    <Icon className="w-5 h-5" />
                    {isCurrent && (
                      <span className="absolute inset-0 rounded-2xl ring-4 ring-emerald-400/20 animate-pulse"></span>
                    )}
                  </motion.div>
                  <span className={`mt-3 text-xs font-bold transition-all duration-300 ${isActive ? 'text-gray-800 translate-y-0' : 'text-gray-400 translate-y-1'}`}>
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dynamic Page Content */}
        <div className="w-full max-w-5xl">
          <AnimatePresence mode='wait'>
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.98 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            >
              {step === Step.UPLOAD && (
                <StepUpload onFileUpload={handleFileUpload} />
              )}

              {step === Step.MAPPING && (
                <StepMapping 
                  headers={headers} 
                  mapping={mapping} 
                  setMapping={setMapping}
                  defaultCountryCode={defaultCountryCode}
                  setDefaultCountryCode={setDefaultCountryCode}
                  onConfirm={handleConfirmMapping}
                  onBack={() => setStep(Step.UPLOAD)}
                />
              )}

              {step === Step.PREVIEW && (
                <StepPreview 
                  contacts={processedData} 
                  onBack={handleReset}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      
      {/* Aesthetic Footer */}
      <footer className="py-6 text-center text-white/60 text-xs font-medium relative z-10 mix-blend-overlay">
        <p>© {new Date().getFullYear()} Contact Wizard. Designed for speed & privacy.</p>
      </footer>
    </div>
  );
}

export default App;