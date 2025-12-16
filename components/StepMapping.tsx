import React from 'react';
import { ColumnMapping } from '../types';
import { ArrowLeft, CheckCircle, Smartphone, User, Mail, Globe, Zap } from 'lucide-react';

interface Props {
  headers: string[];
  mapping: ColumnMapping;
  setMapping: (m: ColumnMapping) => void;
  defaultCountryCode: string;
  setDefaultCountryCode: (code: string) => void;
  onConfirm: () => void;
  onBack: () => void;
}

export const StepMapping: React.FC<Props> = ({ 
  headers, 
  mapping, 
  setMapping, 
  defaultCountryCode, 
  setDefaultCountryCode, 
  onConfirm, 
  onBack 
}) => {
  
  const handleChange = (key: keyof ColumnMapping, value: string) => {
    setMapping({ ...mapping, [key]: value });
  };

  return (
    <div className="w-full">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold text-white mb-2">ربط البيانات</h2>
        <p className="text-emerald-100/80 text-lg">
          ساعدنا في فهم محتوى ملفك لضمان دقة التحويل
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Main Mapping Card */}
        <div className="glass-panel p-8 rounded-3xl shadow-xl space-y-6 md:col-span-2 lg:col-span-1 border border-white/50">
          
          <h3 className="text-xl font-bold text-gray-800 border-b pb-4 flex items-center gap-2">
            <span className="bg-blue-100 p-2 rounded-lg text-blue-600"><User className="w-5 h-5" /></span>
            تعيين الأعمدة
          </h3>

          {/* Name Mapping */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">عمود الاسم (Name)</label>
            <div className="relative">
              <select 
                value={mapping.name} 
                onChange={(e) => handleChange('name', e.target.value)}
                className="w-full p-4 pr-10 border border-gray-200 rounded-xl bg-gray-50 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all appearance-none cursor-pointer hover:bg-white"
              >
                <option value="">-- اختر العمود --</option>
                {headers.map(h => <option key={h} value={h}>{h}</option>)}
              </select>
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <User className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Phone Mapping */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">عمود رقم الهاتف (Phone)</label>
            <div className="relative">
              <select 
                value={mapping.phone} 
                onChange={(e) => handleChange('phone', e.target.value)}
                className="w-full p-4 pr-10 border border-gray-200 rounded-xl bg-gray-50 focus:ring-4 focus:ring-green-100 focus:border-green-500 transition-all appearance-none cursor-pointer hover:bg-white"
              >
                <option value="">-- اختر العمود --</option>
                {headers.map(h => <option key={h} value={h}>{h}</option>)}
              </select>
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <Smartphone className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Email Mapping */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">عمود البريد الإلكتروني (اختياري)</label>
            <div className="relative">
              <select 
                value={mapping.email} 
                onChange={(e) => handleChange('email', e.target.value)}
                className="w-full p-4 pr-10 border border-gray-200 rounded-xl bg-gray-50 focus:ring-4 focus:ring-purple-100 focus:border-purple-500 transition-all appearance-none cursor-pointer hover:bg-white"
              >
                <option value="">-- لا يوجد --</option>
                {headers.map(h => <option key={h} value={h}>{h}</option>)}
              </select>
               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <Mail className="w-5 h-5" />
              </div>
            </div>
          </div>
        </div>

        {/* Settings Card */}
        <div className="flex flex-col gap-6 lg:col-span-1 md:col-span-2">
            
            {/* AI Auto Detect Info */}
            <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-6 rounded-3xl shadow-xl text-white relative overflow-hidden">
                <div className="absolute -right-10 -top-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                <div className="flex items-start gap-3 relative z-10">
                    <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
                        <Zap className="w-6 h-6 text-yellow-300" />
                    </div>
                    <div>
                        <h4 className="font-bold text-lg mb-1">الكشف التلقائي الذكي</h4>
                        <p className="text-indigo-100 text-sm leading-relaxed">
                            يقوم النظام تلقائياً بالتعرف على الأرقام:
                            <br/>
                            🇪🇬 <strong>مصر (01xxxx):</strong> يضيف +20
                            <br/>
                            🇸🇦 <strong>السعودية (05xxxx):</strong> يضيف +966
                        </p>
                    </div>
                </div>
            </div>

            <div className="glass-panel p-8 rounded-3xl shadow-xl border border-white/50 flex-1">
                <h3 className="text-xl font-bold text-gray-800 border-b pb-4 mb-6 flex items-center gap-2">
                    <span className="bg-orange-100 p-2 rounded-lg text-orange-600"><Globe className="w-5 h-5" /></span>
                    الإعداد الاحتياطي
                </h3>
                
                <div className="mb-4">
                    <label className="block text-sm font-bold text-gray-700 mb-3">كود الدولة (لغير مصر والسعودية)</label>
                    <p className="text-xs text-gray-500 mb-3 leading-relaxed">
                       سيتم استخدام هذا الكود <strong>فقط</strong> للأرقام التي لا يتم التعرف عليها تلقائياً كمصرية أو سعودية.
                    </p>
                    <div className="flex items-center gap-2 bg-white border border-gray-300 rounded-xl px-4 py-3 focus-within:ring-4 focus-within:ring-orange-100 focus-within:border-orange-500 transition-all">
                        <span className="text-gray-400 font-bold text-lg">+</span>
                        <input 
                            type="text" 
                            value={defaultCountryCode}
                            onChange={(e) => setDefaultCountryCode(e.target.value.replace(/\D/g, ''))}
                            placeholder="مثال: 971"
                            className="w-full text-lg font-mono font-bold text-gray-800 outline-none bg-transparent"
                        />
                    </div>
                </div>
            </div>
        </div>

      </div>

      <div className="flex justify-between mt-10">
        <button 
          onClick={onBack}
          className="text-white hover:bg-white/10 px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
          رجوع
        </button>
        <button 
          onClick={onConfirm}
          disabled={!mapping.name || !mapping.phone}
          className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-10 py-4 rounded-xl font-bold shadow-lg shadow-green-900/20 hover:shadow-2xl hover:scale-105 transition-all flex items-center gap-3 text-lg"
        >
          معالجة البيانات
          <CheckCircle className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};