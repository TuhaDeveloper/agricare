import { NextResponse } from "next/server";
import { getProducts, getPublishedGuides } from "@/lib/api";
import type {
  PlantAnalysisResult,
  RecommendedGuideItem,
  RecommendedProductItem,
} from "@/types/content";

interface GeminiStructuredPayload {
  plantIdentification?: string;
  tags?: string[];
  careTags?: string[];
  observedSymptoms?: string;
  possibleCauses?: string[];
  alternativeCauses?: string[];
  additionalInfoNeeded?: string[];
  uncertaintyNote?: string;
  actionSteps?: string[];
  relatedGuideCategory?: string;
}

async function matchCatalogAndGuides(
  careTags: string[],
  categoryHint?: string
): Promise<{
  recommendedProducts: RecommendedProductItem[];
  recommendedGuides: RecommendedGuideItem[];
}> {
  const [{ items: products }, { items: guides }] = await Promise.all([
    getProducts(),
    getPublishedGuides(),
  ]);

  const inStock = products.filter((p) => p.stockCount > 0);
  const tagSet = new Set(careTags.map((t) => t.toLowerCase()));

  const scoredProducts = inStock
    .map((p) => {
      const text = `${p.name} ${p.shortDescription} ${p.categorySlug}`.toLowerCase();
      let score = 0;
      if (tagSet.has("pruning") || tagSet.has("leaf_spot") || tagSet.has("fungal")) {
        if (p.categorySlug === "tools" || p.categorySlug === "care-kits") score += 2;
      }
      if (tagSet.has("soil") || tagSet.has("root_rot") || tagSet.has("nutrient")) {
        if (p.categorySlug === "soil" || p.categorySlug === "pots") score += 2;
      }
      if (tagSet.has("pest") || tagSet.has("mealybug") || tagSet.has("leaf_curl")) {
        if (p.categorySlug === "care-kits") score += 3;
      }
      if (text.includes("কাঁচি") || text.includes("কীট")) score += 1;
      return { product: p, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ product }) => ({
      id: product.id,
      slug: product.slug,
      name: product.name,
      priceBdt: product.priceBdt,
      imageUrl: product.imageUrl,
    }));

  const matchedGuides = guides
    .filter((g) => !categoryHint || g.category === categoryHint)
    .slice(0, 2);

  const finalGuides = (matchedGuides.length > 0 ? matchedGuides : guides.slice(0, 2)).map(
    (g) => ({
      slug: g.slug,
      title: g.title,
      category: g.category,
    })
  );

  return {
    recommendedProducts: scoredProducts,
    recommendedGuides: finalGuides,
  };
}

async function analyzeWithGeminiFlash(
  image: File,
  plantName: string,
  symptoms: string,
  duration: string
): Promise<PlantAnalysisResult | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }

  const model = process.env.GEMINI_FLASH_MODEL?.trim() || "gemini-3.5-flash-lite";
  const bytes = await image.arrayBuffer();
  const base64Data = Buffer.from(bytes).toString("base64");
  const mimeType = image.type || "image/jpeg";

  const contextLines = [
    plantName ? `গাছের নাম: ${plantName}` : "",
    symptoms ? `ব্যবহারকারীর বর্ণিত লক্ষণ: ${symptoms}` : "",
    duration ? `সমস্যার সময়কাল: ${duration}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const prompt = `আপনি বাংলাদেশের ছাদবাগান ও ঘরোয়া বাগানের জন্য একজন সহায়ক AI উদ্ভিদ-পরিচর্যা সহকারী।
এই গাছের পাতার ছবিটি পর্যবেক্ষণ করে কেবল বাংলায় নিচের JSON ফরম্যাটে উত্তর দিন।
সতর্কতা:
- কখনোই "নিশ্চিত রোগ নির্ণয়" বা "১০০% নিশ্চিত" দাবি করবেন না; এটি কেবল প্রাথমিক পর্যবেক্ষণ।
- কোনো রাসায়নিক কীটনাশক বা ছত্রাকনাশকের নাম বা ডোজ লিখবেন না।
- ছবি অস্পষ্ট হলে বা তথ্য কম থাকলে তা স্পষ্টভাবে জানান এবং কী কী অতিরিক্ত তথ্য/ছবি লাগবে তা উল্লেখ করুন।
${contextLines ? `\nঅতিরিক্ত তথ্য:\n${contextLines}` : ""}

JSON schema:
{
  "plantIdentification": "গাছটি চিনতে পারলে সম্ভাব্য নাম, নাহলে 'ছবি থেকে নিশ্চিত হওয়া যায়নি'",
  "tags": ["সংক্ষিপ্ত ট্যাগ ১", "ট্যাগ ২"],
  "careTags": ["leaf_spot", "pruning", "soil", "nutrient", "pest", "care"],
  "observedSymptoms": "ছবিতে দেখা লক্ষণের সংক্ষিপ্ত বর্ণনা",
  "possibleCauses": ["সম্ভাব্য মূল কারণ ১", "সম্ভাব্য কারণ ২"],
  "alternativeCauses": ["বিকল্প কারণ (যেমন অতিরিক্ত পানি বা রোদের ঘাটতি)"],
  "additionalInfoNeeded": ["আরও স্পষ্ট করতে যা জানা দরকার (যেমন পানি দেওয়ার নিয়ম, রোদ)"],
  "uncertaintyNote": "ছবি অস্পষ্ট হলে বা নিশ্চিত হতে আরও কী তথ্য লাগবে",
  "actionSteps": ["নিরাপদ প্রাথমিক করণীয় ১", "করণীয় ২"],
  "relatedGuideCategory": "রোগবালাই"
}`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inline_data: {
                mime_type: mimeType,
                data: base64Data,
              },
            },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.3,
      },
    }),
  });

  if (!response.ok) {
    throw new Error("Gemini API request failed");
  }

  const json = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };

  const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error("Empty Gemini response");
  }

  const parsed = JSON.parse(rawText) as GeminiStructuredPayload;
  const careTags = Array.isArray(parsed.careTags)
    ? parsed.careTags
    : ["leaf_spot", "pruning", "care"];

  const { recommendedProducts, recommendedGuides } = await matchCatalogAndGuides(
    careTags,
    parsed.relatedGuideCategory
  );

  return {
    mode: "live",
    message: "AI-ভিত্তিক প্রাথমিক বিশ্লেষণ সম্পন্ন হয়েছে।",
    plantIdentification: parsed.plantIdentification,
    tags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 5) : [],
    observedSymptoms: parsed.observedSymptoms,
    possibleCauses: Array.isArray(parsed.possibleCauses) ? parsed.possibleCauses : [],
    alternativeCauses: Array.isArray(parsed.alternativeCauses)
      ? parsed.alternativeCauses
      : [],
    additionalInfoNeeded: Array.isArray(parsed.additionalInfoNeeded)
      ? parsed.additionalInfoNeeded
      : [],
    uncertaintyNote:
      parsed.uncertaintyNote ??
      "এটি প্রাথমিক পর্যবেক্ষণ; প্রয়োজনে আরও স্পষ্ট ছবি দিন অথবা কৃষিবিদের পরামর্শ নিন।",
    actionSteps: Array.isArray(parsed.actionSteps) ? parsed.actionSteps : [],
    relatedGuideCategory: parsed.relatedGuideCategory ?? "রোগবালাই",
    recommendedProducts,
    recommendedGuides,
  };
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const image = formData.get("image");

    if (!image || !(image instanceof File)) {
      return NextResponse.json(
        { message: "কোনো ছবি পাওয়া যায়নি।" },
        { status: 400 }
      );
    }

    const plantName =
      typeof formData.get("plantName") === "string"
        ? (formData.get("plantName") as string).trim()
        : "";
    const symptoms =
      typeof formData.get("symptoms") === "string"
        ? (formData.get("symptoms") as string).trim()
        : "";
    const duration =
      typeof formData.get("duration") === "string"
        ? (formData.get("duration") as string).trim()
        : "";

    // 1. Prefer Laravel backend when configured & running
    const baseUrl = process.env.LARAVEL_API_BASE_URL?.trim().replace(/\/+$/, "");
    if (baseUrl) {
      try {
        const forwardForm = new FormData();
        forwardForm.append("image", image);
        if (plantName) forwardForm.append("plant_name", plantName);
        if (symptoms) forwardForm.append("symptoms", symptoms);
        if (duration) forwardForm.append("duration", duration);

        const upstream = await fetch(`${baseUrl}/plant-check`, {
          method: "POST",
          body: forwardForm,
        });

        if (upstream.ok) {
          const result = (await upstream.json()) as Partial<PlantAnalysisResult>;
          if (result.mode !== "pending") {
            return NextResponse.json({
              mode: "live",
              message: "পাতার প্রাথমিক পরীক্ষা সম্পন্ন হয়েছে।",
              ...result,
            });
          }
        }
      } catch {
        // Fall through to direct server-side analysis if Laravel is offline
      }
    }

    // 2. Direct server-side AI scan when GEMINI_API_KEY is configured
    const aiResult = await analyzeWithGeminiFlash(
      image,
      plantName,
      symptoms,
      duration
    );
    if (aiResult) {
      return NextResponse.json(aiResult);
    }

    return NextResponse.json({
      mode: "pending",
      message:
        "ছবিটি সঠিকভাবে পাওয়া গেছে। লাইভ স্ক্যানের জন্য সার্ভার কনফিগারেশন অপেক্ষমাণ।",
    } satisfies PlantAnalysisResult);
  } catch {
    return NextResponse.json(
      { message: "ছবি পরীক্ষা করা যায়নি। অনুগ্রহ করে পরে আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }
}
