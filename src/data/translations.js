export const LANGUAGES = [
  { id: "en", label: "English" },
  { id: "hi", label: "Hindi" },
  { id: "mr", label: "Marathi" },
  { id: "bn", label: "Bengali" },
  { id: "ta", label: "Tamil" },
  { id: "te", label: "Telugu" },
  { id: "gu", label: "Gujarati" },
];

export const UI_COPY = {
  en: {
    language: "Language",
    lede: "Prepare an upload that is clear, correctly framed, and within the portal's file-size window.",
    select: "Select",
    adjust: "Adjust",
    download: "Download",
    drop: "Drop your image here",
    release: "Release to add image",
    uploadHint: "JPG or PNG, processed privately on this device",
    process: "Crop & Compress",
    processing: "Processing...",
  },
  hi: {
    language: "भाषा",
    lede: "ऐसी फाइल तैयार करें जो स्पष्ट हो, सही फ्रेम में हो और पोर्टल की फाइल सीमा में हो।",
    select: "चुनें",
    adjust: "समायोजित करें",
    download: "डाउनलोड",
    drop: "अपनी इमेज यहां छोड़ें",
    release: "इमेज जोड़ने के लिए छोड़ें",
    uploadHint: "JPG या PNG, इसी डिवाइस पर निजी रूप से प्रोसेस किया गया",
    process: "क्रॉप और कंप्रेस",
    processing: "प्रोसेस हो रहा है...",
  },
};

export function getCopy(language) {
  return UI_COPY[language] || UI_COPY.en;
}
