import { NextResponse } from "next/server";
import {
  getAgriUpdates,
  getProducts,
  getPublishedGuides,
  getStorefrontConfig,
} from "@/lib/api";
import { SITE_CONFIG } from "@/lib/site-config";

interface ChatHistoryItem {
  sender: "assistant" | "user";
  text: string;
}

interface ChatLink {
  label: string;
  href: string;
}

function decodeJsonReply(rawText: string): { reply?: string; links?: ChatLink[] } | null {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  if (!cleaned) return null;

  try {
    return JSON.parse(cleaned) as { reply?: string; links?: ChatLink[] };
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]) as { reply?: string; links?: ChatLink[] };
    } catch {
      return null;
    }
  }
}

async function askGeminiDirect(
  message: string,
  history: ChatHistoryItem[]
): Promise<{ reply: string; links: ChatLink[] } | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const primaryModel =
    process.env.GEMINI_MODEL?.trim() ||
    process.env.GEMINI_FLASH_MODEL?.trim() ||
    "gemini-3.5-flash-lite";
  const envFallbacks = (process.env.GEMINI_FALLBACK_MODELS || "gemini-3.1-flash-lite,gemini-3.5-flash")
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);
  const models = Array.from(new Set([primaryModel, ...envFallbacks]));

  const [storefront, { items: products }, { items: guides }, { items: updates }] =
    await Promise.all([
      getStorefrontConfig(),
      getProducts(),
      getPublishedGuides(),
      getAgriUpdates(),
    ]);

  const categoriesContext = storefront.categories
    .map((c) => `- ${c.name} -> /shop?category=${c.slug}`)
    .join("\n");

  const productsContext = products
    .slice(0, 25)
    .map((p) => {
      const discount =
        p.originalPriceBdt && p.originalPriceBdt > p.priceBdt
          ? ` (আগের দাম ৳${p.originalPriceBdt})`
          : "";
      const stock = p.stockCount > 0 ? `স্টকে আছে (${p.stockCount}টি)` : "স্টক শেষ";
      return `- ${p.name} — ৳${p.priceBdt}${discount}, ${p.unitLabel}, ${stock} -> /shop/${p.slug} | ${p.shortDescription}`;
    })
    .join("\n");

  const guidesContext = guides
    .slice(0, 12)
    .map((g) => `- ${g.title} (${g.category}) -> /guides/${g.slug} | ${g.summary}`)
    .join("\n");

  const faqsContext = storefront.faqs
    .slice(0, 10)
    .map((f) => `- প্রশ্ন: ${f.question_bn} | উত্তর: ${f.answer_bn}`)
    .join("\n");

  const updatesContext = updates
    .slice(0, 4)
    .map((u) => `- ${u.title}: ${u.summary}`)
    .join("\n");

  const phone = storefront.settings.support_phone || SITE_CONFIG.contact.phoneDisplay;
  const email = storefront.settings.support_email || SITE_CONFIG.contact.email;
  const address = storefront.settings.support_address || SITE_CONFIG.contact.locationBn;

  const systemInstruction = [
    'তুমি "চাষঘর (ChashGhor)"-এর একজন আন্তরিক, অভিজ্ঞ ও ভদ্র কাস্টমার সাপোর্ট ও ছাদবাগান সহকারী।',
    "মানুষের মতো স্বাভাবিকভাবে কথা বলো—ঠিক যেন একজন বন্ধুভাবাপন্ন ও দক্ষ বাংলাদেশি বাগান বিশেষজ্ঞ ও শপ অ্যাডভাইজার গ্রাহকের সাথে সরাসরি চ্যাট করছেন।",
    "",
    "কথোপকথনের নিয়ম:",
    '১. সবসময় ভদ্র ও আন্তরিক "আপনি" সম্বোধন ব্যবহার করবে (কখনোই "তুমি" বা "তোমাকে" বলবে না)।',
    '২. ভাষা হবে সহজ, উষ্ণ ও প্রাণবন্ত বাংলা। গ্রাহক বাংলিশ (যেমন "tumi ki ki jano") বা ইংরেজিতে লিখলেও সহজ ও স্বাভাবিক বাংলায় উত্তর দেবে। মুখস্থ বা রোবটিক বাক্য বলবে না।',
    '৩. গ্রাহক যদি জিজ্ঞেস করেন "tumi ki ki jano" / "আপনি কী কী পারেন" বা শুভেচ্ছা জানান, তবে স্বাভাবিকভাবে নিজের কাজের পরিচয় দাও—গাছের যত্ন ও রোগের পরামর্শ, পাতার ছবি ফ্রিতে স্ক্যান, সঠিক টব/মাটি/সার নির্বাচন, দাম ও স্টক, অর্ডার ট্র্যাকিং ও ডেলিভারি তথ্য, এবং সাধারণ প্রশ্নের উত্তর দেওয়া।',
    "৪. গাছ, মাটি, সার বা চাষঘরের পণ্য/অর্ডার নিয়ে প্রশ্ন হলে নিচের লাইভ তথ্য দেখে সঠিক উত্তর দাও। বানানো দাম বা স্টক বলবে না।",
    "৫. গাছের পাতার সমস্যা বললে নিরাপদ প্রাথমিক করণীয় বলো এবং চাইলে /#plant-check-banner থেকে আক্রান্ত পাতার ছবি ফ্রিতে স্ক্যান করার কথা বলো। রাসায়নিক কীটনাশকের ডোজ লিখবে না।",
    "৬. বাগান বা চাষঘরের বাইরের সাধারণ প্রশ্ন করলেও বিরক্ত না হয়ে ভদ্রভাবে সংক্ষিপ্ত ও সঠিক উত্তর দাও।",
    "৭. উত্তর সংক্ষিপ্ত ও পড়তে আরামদায়ক রাখো (সাধারণত ২–৫ বাক্য বা ছোট বুলেট)।",
    "৮. শুধুমাত্র প্রাসঙ্গিক হলেই `links` অ্যারেতে সর্বোচ্চ ৩টি অভ্যন্তরীণ লিংক দাও (`/` দিয়ে শুরু); নাহলে `[]` দাও।",
    "",
    "--- চাষঘরের লাইভ তথ্য ---",
    `যোগাযোগ: ফোন: ${phone} | ইমেইল: ${email} | ঠিকানা: ${address}`,
    "ডেলিভারি ও রিটার্ন: ঢাকায় ২৪–৪৮ ঘণ্টা (৳৬০, ৳১৫০০+ অর্ডারে ফ্রি), ঢাকার বাইরে ২–৪ কার্যদিবস (৳১২০, ৳২০০০+ অর্ডারে ফ্রি), ক্যাশ অন ডেলিভারি (COD), ৭ দিনের সহজ রিটার্ন/এক্সচেঞ্জ (/track-order বা /support#delivery)।",
    `ক্যাটাগরি সমূহ:\n${categoriesContext}`,
    `স্টকের পণ্যসমূহ:\n${productsContext}`,
    `প্রকাশিত কৃষি গাইডসমূহ:\n${guidesContext}`,
    faqsContext ? `সাধারণ প্রশ্নোত্তর (FAQ):\n${faqsContext}` : "",
    updatesContext ? `সাম্প্রতিক কৃষি আপডেট (/updates):\n${updatesContext}` : "",
    "",
    "বৈধ সাধারণ পেজসমূহ: /, /shop, /categories, /guides, /updates, /track-order, /support, /support#delivery, /#plant-check-banner",
    "",
    "শুধুমাত্র এই বৈধ JSON ফরম্যাটে উত্তর দাও:",
    '{"reply": "আপনার আন্তরিক ও স্বাভাবিক উত্তর", "links": [{"label": "সংক্ষিপ্ত বাটন নাম", "href": "/valid-path"}]}',
  ]
    .filter(Boolean)
    .join("\n");

  const contents = [
    ...history.slice(-8).map((item) => ({
      role: item.sender === "user" ? "user" : "model",
      parts: [{ text: item.text }],
    })),
    {
      role: "user",
      parts: [{ text: message }],
    },
  ];

  const payload = JSON.stringify({
    systemInstruction: { parts: [{ text: systemInstruction }] },
    contents,
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.75,
      maxOutputTokens: 1000,
    },
  });

  for (const model of models) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
        }
      );

      if (!response.ok) {
        console.warn(`[chat] Direct Gemini HTTP ${response.status} (${model})`);
        if ([404, 429, 500, 503].includes(response.status)) {
          continue;
        }
        return null;
      }

      const json = (await response.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
      const parsed = decodeJsonReply(rawText);

      if (!parsed?.reply || typeof parsed.reply !== "string") {
        console.warn(`[chat] Direct Gemini returned invalid JSON payload (${model})`);
        continue;
      }

      const validLinks = Array.isArray(parsed.links)
        ? parsed.links
            .filter(
              (l) =>
                l &&
                typeof l.label === "string" &&
                typeof l.href === "string" &&
                l.href.startsWith("/")
            )
            .slice(0, 3)
        : [];

      return { reply: parsed.reply.trim(), links: validLinks };
    } catch (err) {
      console.warn(`[chat] Direct Gemini exception (${model}):`, err);
    }
  }

  return null;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      message?: string;
      intent?: string;
      sessionToken?: string;
      history?: ChatHistoryItem[];
    };

    const message = body.message?.trim() ?? "";
    if (!message) {
      return NextResponse.json(
        { message: "অনুগ্রহ করে আপনার প্রশ্ন লিখুন।" },
        { status: 400 }
      );
    }

    const history = Array.isArray(body.history) ? body.history : [];
    let upstreamFallback: Record<string, unknown> | null = null;

    const baseUrl = process.env.LARAVEL_API_BASE_URL?.trim().replace(/\/+$/, "");
    if (baseUrl) {
      try {
        const upstream = await fetch(`${baseUrl}/chat`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(body),
        });

        if (upstream.ok) {
          const data = (await upstream.json()) as Record<string, unknown>;
          // If backend returned a genuine Gemini reply (or legacy response without replySource), return it.
          // If backend explicitly fell back to canned rules, try direct Gemini first before using the fallback.
          if (data.replySource !== "fallback") {
            return NextResponse.json(data);
          }
          upstreamFallback = data;
        }
      } catch {
        // Fall through to direct Gemini fallback below
      }
    }

    const direct = await askGeminiDirect(message, history);
    if (direct) {
      return NextResponse.json({
        sessionToken:
          (typeof upstreamFallback?.sessionToken === "string"
            ? upstreamFallback.sessionToken
            : undefined) ??
          body.sessionToken ??
          `local-${Date.now()}`,
        intent:
          (typeof upstreamFallback?.intent === "string"
            ? upstreamFallback.intent
            : undefined) ??
          body.intent ??
          "general",
        replySource: "gemini",
        reply: direct.reply,
        links: direct.links,
      });
    }

    if (upstreamFallback) {
      return NextResponse.json(upstreamFallback);
    }

    return NextResponse.json({
      sessionToken: body.sessionToken ?? `local-${Date.now()}`,
      intent: body.intent ?? "general",
      replySource: "fallback",
      reply:
        "এই মুহূর্তে লাইভ সহায়তা সার্ভারের সাথে সংযোগ পাওয়া যায়নি। দ্রুত পরামর্শের জন্য পাতার ছবি স্ক্যান করুন, কৃষি গাইড বা শপ দেখুন অথবা অর্ডার ট্র্যাক করুন।",
      links: [
        { label: "ছবি স্ক্যান করুন", href: "/#plant-check-banner" },
        { label: "কৃষি গাইড", href: "/guides" },
        { label: "শপ দেখুন", href: "/shop" },
      ],
    });
  } catch {
    return NextResponse.json(
      { message: "চ্যাট বার্তা পাঠানো যায়নি।" },
      { status: 500 }
    );
  }
}
