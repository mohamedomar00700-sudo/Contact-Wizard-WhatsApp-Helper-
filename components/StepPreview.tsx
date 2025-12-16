import React, { useState, useEffect, useMemo } from 'react';
import { ProcessedContact } from '../types';
import { generateVCard, downloadVCard } from '../utils/vcardGenerator';
import { Download, MessageCircle, AlertTriangle, CheckCheck, XCircle, UserCheck, Trash2, Edit2, Save, Layers, Filter, QrCode, X, UserPlus, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import QRCode from 'qrcode';

interface Props {
  contacts: ProcessedContact[];
  onBack: () => void;
}

export const StepPreview: React.FC<Props> = ({ contacts: initialContacts, onBack }) => {
  const [contacts, setContacts] = useState<ProcessedContact[]>(initialContacts);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{name: string, phone: string}>({ name: '', phone: '' });
  const [splitSize, setSplitSize] = useState<number>(0); 
  const [showDuplicateAlert, setShowDuplicateAlert] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrCodeData, setQrCodeData] = useState<string>('');
  const [qrWarning, setQrWarning] = useState<string>('');
  
  // New: Prefix State
  const [namePrefix, setNamePrefix] = useState<string>('');

  // Helper to get data ready for export with prefix applied
  const getExportData = () => {
    if (!namePrefix.trim()) return contacts;
    return contacts.map(c => ({
      ...c,
      formattedName: `${namePrefix.trim()} - ${c.formattedName}`
    }));
  };

  // Stats Calculation
  const stats = useMemo(() => {
    const valid = contacts.filter(c => c.isValidPhone).length;
    const invalid = contacts.length - valid;
    return { valid, invalid };
  }, [contacts]);

  const duplicateCount = useMemo(() => {
    return contacts.length - new Set(contacts.map(c => c.formattedPhone)).size;
  }, [contacts]);

  useEffect(() => {
    if (duplicateCount > 0) setShowDuplicateAlert(true);
    else setShowDuplicateAlert(false);
  }, [duplicateCount]);

  // Actions
  const handleRemoveDuplicates = () => {
    const unique = new Map();
    contacts.forEach(c => {
      if (!unique.has(c.formattedPhone)) {
        unique.set(c.formattedPhone, c);
      }
    });
    setContacts(Array.from(unique.values()));
  };

  const handleDownload = () => {
    const dataToExport = getExportData();
    
    if (splitSize === 0 || dataToExport.length <= splitSize) {
      const vcfContent = generateVCard(dataToExport);
      downloadVCard(vcfContent, namePrefix ? `contacts_${namePrefix}.vcf` : `united_pharmacy_contacts.vcf`);
      return;
    }
    
    const totalChunks = Math.ceil(dataToExport.length / splitSize);
    for (let i = 0; i < totalChunks; i++) {
      const chunk = dataToExport.slice(i * splitSize, (i + 1) * splitSize);
      const vcfContent = generateVCard(chunk);
      setTimeout(() => {
        downloadVCard(vcfContent, namePrefix ? `contacts_${namePrefix}_part_${i + 1}.vcf` : `united_part_${i + 1}.vcf`);
      }, i * 500);
    }
  };

  const handleShowQR = async () => {
    const MAX_QR_CONTACTS = 50;
    const dataToExport = getExportData();
    let contactsToEncode = dataToExport.filter(c => c.isValidPhone);
    
    if (contactsToEncode.length === 0) {
      alert("لا توجد أرقام صالحة لعرضها");
      return;
    }

    if (contactsToEncode.length > MAX_QR_CONTACTS) {
      setQrWarning(`تنبيه: الكود يحتوي على أول ${MAX_QR_CONTACTS} اسم فقط لضمان إمكانية المسح.`);
      contactsToEncode = contactsToEncode.slice(0, MAX_QR_CONTACTS);
    } else {
      setQrWarning('');
    }

    const vcfString = generateVCard(contactsToEncode);
    try {
      const url = await QRCode.toDataURL(vcfString, { width: 300, margin: 2 });
      setQrCodeData(url);
      setQrModalOpen(true);
    } catch (err) {
      console.error(err);
      alert("حدث خطأ أثناء توليد الكود");
    }
  };

  const startEditing = (contact: ProcessedContact) => {
    setEditingId(contact.id);
    setEditForm({ name: contact.formattedName, phone: contact.formattedPhone });
  };

  const saveEdit = (id: string) => {
    const updatedContacts = contacts.map(c => {
      if (c.id === id) {
        const isValid = editForm.phone.replace(/\D/g, '').length >= 8;
        return { 
          ...c, 
          formattedName: editForm.name, 
          formattedPhone: editForm.phone,
          isValidPhone: isValid
        };
      }
      return c;
    });
    setContacts(updatedContacts);
    setEditingId(null);
  };

  const deleteContact = (id: string) => {
    setContacts(contacts.filter(c => c.id !== id));
  };

  return (
    <div className="w-full relative">
      
      {/* Control Bar */}
      <div className="glass-panel p-4 rounded-2xl mb-6 flex flex-col md:flex-row justify-between items-center gap-4 border border-white/50 shadow-lg">
        <div className="flex flex-wrap items-center gap-4 justify-center md:justify-start">
           {/* Splitter */}
           <div className="relative group">
              <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-gray-200 text-gray-700 shadow-sm">
                <Layers className="w-4 h-4 text-blue-500" />
                <select 
                  className="bg-transparent outline-none appearance-none font-bold text-sm cursor-pointer pr-4"
                  value={splitSize}
                  onChange={(e) => setSplitSize(Number(e.target.value))}
                >
                  <option value={0}>ملف واحد (الكل)</option>
                  <option value={200}>تقسيم: 200 زميل/ملف</option>
                  <option value={500}>تقسيم: 500 زميل/ملف</option>
                  <option value={1000}>تقسيم: 1000 زميل/ملف</option>
                </select>
              </div>
           </div>

           {/* Duplicate Remover */}
           <AnimatePresence>
             {duplicateCount > 0 && (
               <motion.button
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  onClick={handleRemoveDuplicates}
                  className="flex items-center gap-2 bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 px-4 py-2 rounded-xl text-sm font-bold transition-colors shadow-sm"
               >
                 <Filter className="w-4 h-4" />
                 إزالة {duplicateCount} تكرار
               </motion.button>
             )}
           </AnimatePresence>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
            <button
                onClick={handleShowQR}
                className="flex-1 md:flex-none bg-white text-gray-700 hover:bg-gray-50 border border-gray-200 px-4 py-3 rounded-xl font-bold shadow-sm transition-all flex items-center justify-center gap-2"
                title="عرض QR Code"
            >
                <QrCode className="w-5 h-5" />
                <span className="md:hidden lg:inline">QR Code</span>
            </button>
            <button 
            onClick={handleDownload}
            className="flex-[2] md:flex-none bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-green-900/20 hover:shadow-xl hover:-translate-y-1 transition-all flex items-center justify-center gap-2"
            >
            <Download className="w-5 h-5" />
            {splitSize > 0 ? 'تحميل المقسم' : 'تحميل VCF'}
            </button>
        </div>
      </div>

      {/* Group Helper Section */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
        
        {/* Summary Cards */}
        <div className="lg:col-span-1 flex flex-col gap-4">
             <motion.div layout className="bg-white/80 backdrop-blur p-4 rounded-2xl shadow-sm border border-blue-100 flex items-center justify-between">
                <div>
                    <p className="text-gray-400 text-xs font-bold mb-1">العدد الكلي</p>
                    <h4 className="text-3xl font-bold text-gray-800">{contacts.length}</h4>
                </div>
                <div className="bg-blue-50 p-3 rounded-xl text-blue-500"><UserCheck className="w-6 h-6"/></div>
            </motion.div>
            <motion.div layout className="bg-white/80 backdrop-blur p-4 rounded-2xl shadow-sm border border-green-100 flex items-center justify-between">
                <div>
                    <p className="text-gray-400 text-xs font-bold mb-1">صالح</p>
                    <h4 className="text-3xl font-bold text-green-600">{stats.valid}</h4>
                </div>
                <div className="bg-green-50 p-3 rounded-xl text-green-500"><CheckCheck className="w-6 h-6"/></div>
            </motion.div>
        </div>

        {/* Smart Tagging / Group Helper */}
        <div className="lg:col-span-3 bg-gradient-to-br from-indigo-50 to-blue-50 backdrop-blur rounded-2xl p-6 shadow-sm border border-blue-100 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-32 h-32 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-5"></div>
            
            <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between relative z-10">
                <div className="flex-1">
                    <h3 className="text-xl font-bold text-indigo-900 mb-2 flex items-center gap-2">
                        <UserPlus className="w-6 h-6 text-indigo-600" />
                        تجهيز للجروب (هام جداً)
                    </h3>
                    <p className="text-sm text-indigo-700/80 leading-relaxed mb-4">
                        لتسهيل إضافة الدفعة الجديدة للجروب، اكتب اسم مميز للدفعة (مثال: <strong>دفعة_نوفمبر_2024</strong>).
                        <br/>
                        عند الحفظ، سيتم إضافة هذا الاسم قبل اسم كل صيدلي.
                        <br/>
                        <span className="text-xs mt-1 block font-bold text-indigo-500">
                           💡 في واتساب: انشئ جروب جديد -> ابحث عن "دفعة_نوفمبر" -> اختر الكل.
                        </span>
                    </p>
                </div>

                <div className="w-full md:w-auto min-w-[300px] bg-white p-4 rounded-xl shadow-sm border border-indigo-100">
                    <label className="text-xs font-bold text-gray-500 mb-2 block flex items-center gap-1">
                        <Tag className="w-3 h-3" />
                        اسم الدفعة / Wave Name
                    </label>
                    <input 
                        type="text" 
                        value={namePrefix}
                        onChange={(e) => setNamePrefix(e.target.value)}
                        placeholder="مثال: تدريب_المتحدة_Wave1"
                        className="w-full p-3 bg-gray-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-lg outline-none transition-all font-bold text-gray-800"
                    />
                    {namePrefix && (
                        <div className="mt-2 text-xs text-center text-gray-400">
                            معاينة: <span className="font-bold text-indigo-600">{namePrefix} - د. أحمد محمد</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="glass-panel rounded-2xl shadow-2xl overflow-hidden mb-6 border border-white/50 flex flex-col">
        <div className="overflow-x-auto max-h-[500px] overflow-y-auto custom-scrollbar">
          <table className="w-full text-sm text-right">
            <thead className="bg-gray-50/90 backdrop-blur text-gray-700 font-bold border-b border-gray-200 sticky top-0 z-10 shadow-sm">
              <tr>
                <th className="p-4 w-1/3">الاسم (كما سيظهر)</th>
                <th className="p-4 w-1/3">رقم الهاتف</th>
                <th className="p-4">الحالة</th>
                <th className="p-4 text-center">أدوات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white/80">
              <AnimatePresence>
                {contacts.map((contact) => (
                  <motion.tr 
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, height: 0 }}
                    key={contact.id} 
                    className={`hover:bg-blue-50/50 transition-colors group ${editingId === contact.id ? 'bg-blue-50' : ''}`}
                  >
                    <td className="p-4">
                      {editingId === contact.id ? (
                        <input 
                          type="text" 
                          value={editForm.name}
                          onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                          className="w-full p-2 rounded-lg border border-blue-300 focus:ring-2 focus:ring-blue-500 outline-none"
                          autoFocus
                        />
                      ) : (
                        <span className="font-bold text-gray-800">
                            {namePrefix ? (
                                <>
                                    <span className="text-indigo-600 opacity-75">{namePrefix} - </span>
                                    {contact.formattedName}
                                </>
                            ) : contact.formattedName}
                        </span>
                      )}
                    </td>
                    
                    <td className="p-4">
                       {editingId === contact.id ? (
                        <input 
                          type="text" 
                          dir="ltr"
                          value={editForm.phone}
                          onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                          className="w-full p-2 rounded-lg border border-blue-300 focus:ring-2 focus:ring-blue-500 outline-none font-mono text-right"
                        />
                      ) : (
                        <span className="font-mono text-gray-600 dir-ltr inline-block w-full text-right font-medium cursor-pointer" onClick={() => startEditing(contact)}>
                          {contact.formattedPhone}
                        </span>
                      )}
                    </td>

                    <td className="p-4">
                      {contact.isValidPhone ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-700 border border-green-200">
                          صالح
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-600 border border-red-100">
                          تنسيق خاطئ
                        </span>
                      )}
                    </td>

                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                        {editingId === contact.id ? (
                          <button onClick={() => saveEdit(contact.id)} className="p-2 text-green-600 hover:bg-green-100 rounded-lg" title="حفظ">
                            <Save className="w-4 h-4" />
                          </button>
                        ) : (
                          <button onClick={() => startEditing(contact)} className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg" title="تعديل">
                            <Edit2 className="w-4 h-4" />
                          </button>
                        )}
                        
                        <button onClick={() => deleteContact(contact.id)} className="p-2 text-red-500 hover:bg-red-100 rounded-lg" title="حذف">
                          <Trash2 className="w-4 h-4" />
                        </button>

                        {contact.isValidPhone && !editingId && (
                          <a 
                            href={`https://wa.me/${contact.formattedPhone.replace(/\+/g, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 text-green-600 hover:bg-green-100 rounded-lg"
                            title="فتح في واتساب"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
        {contacts.length === 0 && (
            <div className="p-12 text-center flex flex-col items-center justify-center text-gray-400">
                <XCircle className="w-12 h-12 mb-2 opacity-20" />
                <p className="font-medium">تم حذف جميع البيانات</p>
            </div>
        )}
      </div>

      <div className="text-center">
        <button onClick={onBack} className="text-white/70 hover:text-white text-sm underline transition-colors">
          رفع ملف آخر والبدء من جديد
        </button>
      </div>

      {/* QR Code Modal */}
      <AnimatePresence>
        {qrModalOpen && (
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            >
                <motion.div 
                    initial={{ scale: 0.9, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.9, y: 20 }}
                    className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl relative"
                >
                    <button 
                        onClick={() => setQrModalOpen(false)}
                        className="absolute top-4 left-4 p-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-600" />
                    </button>
                    
                    <div className="text-center">
                        <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600">
                            <QrCode className="w-8 h-8" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-800 mb-2">مسح الكود</h3>
                        <p className="text-gray-500 text-sm mb-6">
                            امسح الكود بكاميرا الموبايل لإضافة الأسماء مباشرة
                        </p>
                        
                        {qrWarning && (
                            <div className="bg-amber-50 text-amber-700 text-xs p-3 rounded-xl mb-4 text-right">
                                {qrWarning}
                            </div>
                        )}

                        <div className="bg-white p-2 rounded-xl border-2 border-dashed border-gray-200 inline-block mb-4">
                            <img src={qrCodeData} alt="Contacts QR Code" className="w-48 h-48 block" />
                        </div>
                        
                        {namePrefix && (
                           <p className="text-sm font-bold text-indigo-600 mb-2">
                              سيتم حفظ الأسماء ببادئة: {namePrefix}
                           </p>
                        )}

                        <p className="text-xs text-gray-400">
                            يدعم معظم هواتف آيفون وأندرويد الحديثة
                        </p>
                    </div>
                </motion.div>
            </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};