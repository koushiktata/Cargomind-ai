// Axios or Fetch wrapper for API integration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

export const aiService = {
  getInvestigationReport: async (trackingNumber) => {
    const res = await fetch(`${API_BASE_URL}/ai/investigation/${trackingNumber}`);
    if (!res.ok) throw new Error("Failed to fetch investigation report");
    return res.json();
  },

  evaluateRisk: async (data) => {
    const res = await fetch(`${API_BASE_URL}/ai/evaluate-risk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Failed to evaluate risk");
    return res.json();
  },

  uploadSealImage: async (trackingNumber, file) => {
    const formData = new FormData();
    formData.append("file", file);
    
    const res = await fetch(`${API_BASE_URL}/ai/compare-images?tracking_number=${trackingNumber}`, {
      method: 'POST',
      body: formData
    });
    if (!res.ok) throw new Error("Failed to upload image");
    return res.json();
  }
};
