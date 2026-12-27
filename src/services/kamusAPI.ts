const API_BASE_URL = "https://kamusrejang.vercel.app";

export type TranslationResponse = {
  result: string;
  aksara: string;
};

export async function translateText(
  text: string,
  isReverse: boolean,
  language: string,
): Promise<TranslationResponse> {
  const mode = isReverse ? "rejang" : language;

  // Auto Detect tidak cocok sebagai bahasa tujuan.
  const targetLanguage = language === "auto" ? "id" : language;

  const params = new URLSearchParams({
    word: text.trim(),
    lang: targetLanguage,
  });

  const endpoint = isReverse
    ? `/api/word/translate/${mode}?${params}`
    : `/api/word/translate/${mode}?${params}`;

  const response = await fetch(`${API_BASE_URL}${endpoint}`);

  if (!response.ok) {
    throw new Error(`Translation failed: ${response.status}`);
  }

  const data = await response.json();

  if (!data || typeof data.result !== "string") {
    throw new Error("Invalid API response");
  }

  return {
    result: data.result,
    aksara: data.aksara ?? "",
  };
}

export async function convertToKaganga(text: string): Promise<string> {
  const params = new URLSearchParams({
    word: text.trim(),
  });

  const response = await fetch(`${API_BASE_URL}/api/word/kaganga?${params}`);

  if (!response.ok) {
    throw new Error(`Kaganga conversion failed: ${response.status}`);
  }

  const data = await response.json();

  if (typeof data !== "string") {
    throw new Error("Invalid Kaganga response");
  }

  return data;
}
