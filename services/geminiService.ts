import { ProcessedContact } from "../types";

// AI Service has been disabled per user request.
// This file is kept as a placeholder if needed later, but stripped of dependencies.

export const cleanContactsWithGemini = async (
  contacts: ProcessedContact[],
  apiKey: string
): Promise<ProcessedContact[]> => {
  console.warn("AI features are disabled.");
  return contacts;
};