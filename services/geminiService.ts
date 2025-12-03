import { GoogleGenAI, Type } from "@google/genai";
import { VideoItem, Platform } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// We simulate getting structured data by asking Gemini to generate realistic JSON
// based on its knowledge of trends. In a real-world scenario with the Search Tool,
// we would parse the search results. Here, we use a schema for robust UI data.
export const fetchTrendingVideos = async (category: string, dateInfo: string): Promise<VideoItem[]> => {
  try {
    const prompt = `
      Generate a list of 5 trending video items for the category "${category}".
      Context: The user wants to see what was trending on "${dateInfo}".
      Platforms should be mixed between YouTube, TikTok, Instagram, and Twitter.
      
      For the "videoUrl", construct a valid search URL for that platform that would find this specific content 
      (e.g., https://www.youtube.com/results?search_query=... or https://www.tiktok.com/tag/...).
      
      Make the titles catchy and realistic.
      Generate realistic view counts (e.g. "2.5M", "500K").
      Use a random seed based on the category name to vary results slightly but keep them consistent.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              platform: { type: Type.STRING }, // Will map to Enum later or keep string
              views: { type: Type.STRING },
              description: { type: Type.STRING },
              videoUrl: { type: Type.STRING },
            },
            required: ["id", "title", "platform", "views", "description", "videoUrl"]
          }
        }
      }
    });

    const rawData = JSON.parse(response.text || "[]");
    
    // Enrich with local data that the model doesn't need to generate (like images)
    // We use picsum with a random seed based on ID to get consistent images for the same "video"
    return rawData.map((item: any, index: number) => ({
      ...item,
      category,
      date: new Date().toISOString(),
      thumbnailUrl: `https://picsum.photos/400/225?random=${Math.floor(Math.random() * 1000) + index}`,
      // Normalize platform string to enum if needed, or just use as is for display
    }));

  } catch (error) {
    console.error("Gemini API Error:", error);
    // Fallback data in case of API failure (e.g., quota, network)
    return Array.from({ length: 4 }).map((_, i) => ({
      id: `fallback-${i}`,
      title: `Trending ${category} Video #${i + 1}`,
      platform: i % 2 === 0 ? Platform.YOUTUBE : Platform.TIKTOK,
      thumbnailUrl: `https://picsum.photos/400/225?random=${i}`,
      videoUrl: 'https://youtube.com',
      views: '100K',
      category: category,
      description: 'Content currently unavailable via AI. Please try again.',
      date: new Date().toISOString()
    }));
  }
};