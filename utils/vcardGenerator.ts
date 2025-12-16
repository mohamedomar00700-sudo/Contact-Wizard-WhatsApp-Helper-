import { ProcessedContact } from "../types";

export const generateVCard = (contacts: ProcessedContact[]): string => {
  let vCardString = '';

  contacts.forEach(contact => {
    if (!contact.isValidPhone) return;

    vCardString += 'BEGIN:VCARD\n';
    vCardString += 'VERSION:3.0\n';
    vCardString += `FN:${contact.formattedName || 'Unknown'}\n`; // Full Name
    vCardString += `TEL;TYPE=CELL:${contact.formattedPhone}\n`;
    if (contact.formattedEmail) {
      vCardString += `EMAIL:${contact.formattedEmail}\n`;
    }
    vCardString += 'END:VCARD\n';
  });

  return vCardString;
};

export const downloadVCard = (content: string, filename: string = 'contacts.vcf') => {
  const element = document.createElement("a");
  const file = new Blob([content], { type: 'text/vcard;charset=utf-8' });
  element.href = URL.createObjectURL(file);
  element.download = filename;
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
};
