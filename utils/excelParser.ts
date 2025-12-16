import * as XLSX from 'xlsx';
import { RawRow } from '../types';

export const parseExcelFile = (file: File): Promise<{ headers: string[]; data: RawRow[] }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json<RawRow>(sheet, { defval: '' });
        
        if (jsonData.length === 0) {
          resolve({ headers: [], data: [] });
          return;
        }

        const headers = Object.keys(jsonData[0]);
        resolve({ headers, data: jsonData });
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsBinaryString(file);
  });
};

/**
 * Heuristic scoring to auto-detect columns
 */
export const detectColumns = (headers: string[], data: RawRow[]) => {
  const scores = {
    name: {} as Record<string, number>,
    phone: {} as Record<string, number>,
    email: {} as Record<string, number>,
  };

  // Initialize scores
  headers.forEach(h => {
    scores.name[h] = 0;
    scores.phone[h] = 0;
    scores.email[h] = 0;
  });

  const sampleSize = Math.min(data.length, 10);
  
  // Regex patterns
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  // Matches digits, allowing for +, -, space, brackets. At least 7 digits.
  const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/im; 
  // Looks like a phone number (loose check for digits)
  const loosePhoneRegex = /\d{8,}/; 

  for (let i = 0; i < sampleSize; i++) {
    const row = data[i];
    headers.forEach(header => {
      const value = String(row[header] || '').trim();
      
      if (!value) return;

      // Email Detection
      if (emailRegex.test(value)) {
        scores.email[header] += 5;
      }
      if (header.toLowerCase().includes('email') || header.toLowerCase().includes('mail') || header.includes('إيميل') || header.includes('بريد')) {
        scores.email[header] += 3;
      }

      // Phone Detection
      const digitCount = (value.match(/\d/g) || []).length;
      if (digitCount > 6 && (loosePhoneRegex.test(value) || value.startsWith('+') || value.startsWith('00') || value.startsWith('01'))) {
        scores.phone[header] += 5;
      }
      if (header.toLowerCase().includes('phone') || header.toLowerCase().includes('mobile') || header.toLowerCase().includes('tel') || header.includes('تليفون') || header.includes('هاتف') || header.includes('موبايل') || header.includes('جوال')) {
        scores.phone[header] += 3;
      }

      // Name Detection (Fallback)
      // If it's not an email and doesn't have many digits, and has spaces (First Last), likely a name
      if (!emailRegex.test(value) && digitCount < 4 && value.includes(' ')) {
        scores.name[header] += 2;
      }
      if (header.toLowerCase().includes('name') || header.includes('اسم') || header.includes('عميل')) {
        scores.name[header] += 4;
      }
    });
  }

  const getBest = (scoreMap: Record<string, number>) => {
    const sorted = Object.entries(scoreMap).sort((a, b) => b[1] - a[1]);
    return sorted[0] && sorted[0][1] > 0 ? sorted[0][0] : '';
  };

  return {
    name: getBest(scores.name),
    phone: getBest(scores.phone),
    email: getBest(scores.email),
  };
};
