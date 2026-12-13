import { NextResponse } from "next/server";
import { getProducts, getPublishedGuides } from "@/lib/api";

interface ChatHistoryItem {
  sender: "assistant" | "user";
  text: string;
}

interface ChatLink {
  label: string;
  href: string;
}

async function askGeminiDirect(
  message: string,
  intent: string,
  history: ChatHistoryItem[]
): Promise<{ reply: string; links: ChatLink[] } | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const [{ items: products }, { items: guides }] = await Promise.all([
    getProducts(),
    getPublishedGuides(),
  ]);

  const productsContext = products
    .slice(0, 15)
    .map(
      (p) =>
        `- ${p.name} (৳${p.priceBdt}, ${p.unitLabel}, স্টক: ${p.stockCount}) -> লিংক: /shop/${p.slug} | ${p.shortDescription}`
    )
    .join("\n");

  const guidesContext = guides
    .slice(0, 10)
    .map((g) => `- ${g.title} -> লিংক: /guides/${g.slug} | ${g.summary}`)
    .join("\n");

  const systemInstruction = [
    'তুমি "কৃষিসেবা (KrishiSheva)"-এর একজন আন্তরিক, বন্ধুত্বপূর্ণ এবং মানুষের মতো কথা বলা AI সহকারী।',
    "ব্যবহারকারী যেকোনো বিষয়ে প্রশ্ন করতে পারেন—গাছের যত্ন, ছাদবাগান, রোগবালাই, পণ্য বা দাম, অর্ডার/ডেলিভারি, অথবা একদম বাইরের যেকোনো সাধারণ প্রশ্ন।",
    "নির্দেশনা:",
    "১. সবসময় মানুষের মতো স্বাভাবিক, উষ্ণ ও সহজ বাংলায় উত্তর দাও (ব্যবহারকারী ইংরেজি বা বাংলিশে লিখলেও সহজ বাংলায় আন্তরিকভাবে উত্তর দাও)। মুখস্থ বা রোবটিক উত্তর দেবে না।",
    "২. গাছ, বাগান, মাটি, সার বা কৃষিসেবার পণ্য/অর্ডার নিয়ে প্রশ্ন হলে নিচের তথ্য ব্যবহার করে সঠিক পরামর্শ দাও। পাতার রোগ বোঝার জন্য ছবি স্ক্যান করতে /#plant-check উল্লেখ করতে পারো।",
    "৩. যদি ব্যবহারকারী বাগান বা কৃষিসেবার বাইরের কোনো সাধারণ প্রশ্ন করেন (যেমন hello, শুভেচ্ছা, সাধারণ জ্ঞান, আবহাওয়া, দৈনন্দিন কথা), তবে ভদ্র ও বন্ধুত্বপূর্ণভাবে মানুষের মতো সঠিক সংক্ষিপ্ত উত্তর দাও।",
    "৪. উত্তর সংক্ষিপ্ত ও সহজ রাখো (২-৫ বাক্য)।",
    "৫. শুধুমাত্র প্রাসঙ্গিক হলেই `links` অ্যারেতে সর্বোচ্চ ৩টি লিংক দাও (অন্যথায় `[]` দাও)।",
    "",
    "--- কৃষিসেবার তথ্য ---",
    "ডেলিভারি ও রিটার্ন: ঢাকায় ২৪–৪৮ ঘণ্টা (৳৬০), ঢাকার বাইরে ২–৪ দিন (৳১২০), ক্যাশ অন ডেলিভারি (COD), ৭ দিনের সহজ রিটার্ন/এক্সচেঞ্জ (/track-order)।",
    `স্টকের পণ্যসমূহ:\n${productsContext}`,
    `প্রকাশিত কৃষি গাইডসমূহ:\n${guidesContext}`,
    "",
    "শুধুমাত্র এই বৈধ JSON ফরম্যাটে উত্তর দাও:",
    '{"reply": "তোমার আন্তরিক উত্তর", "links": [{"label": "বাটনের লেখা", "href": "/valid-path"}]}',
  ].join("\n");

  const contents = [
    ...history.slice(-8).map((item) => ({
      role: item.sender === "user" ? "user" : "model",
      parts: [{ text: item.text }],
    })),
    {
      role: "user",
      parts: [{ text: `[ইঙ্গিত: ${intent}] ${message}` }],
    },
  ];

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents,
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.7,
            maxOutputTokens: 600,
          },
        }),
      }
    );

    if (!response.ok) return null;

    const json = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    const parsed = JSON.parse(rawText) as { reply?: string; links?: ChatLink[] };

    if (!parsed.reply || typeof parsed.reply !== "string") return null;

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
  } catch {
    return null;
  }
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
          const data = await upstream.json();
          return NextResponse.json(data);
        }
      } catch {
        // Fall through to direct Gemini fallback below
      }
    }

    const direct = await askGeminiDirect(
      message,
      body.intent ?? "general",
      Array.isArray(body.history) ? body.history : []
    );

    if (direct) {
      return NextResponse.json({
        sessionToken: body.sessionToken ?? `local-${Date.now()}`,
        intent: body.intent ?? "general",
        reply: direct.reply,
        links: direct.links,
      });
    }

    return NextResponse.json({
      sessionToken: body.sessionToken ?? `local-${Date.now()}`,
      intent: body.intent ?? "general",
      reply:
        "এই মুহূর্তে লাইভ সহায়তা সার্ভারের সাথে সংযোগ পাওয়া যায়নি। দ্রুত পরামর্শের জন্য কৃষি গাইড বা দোকান দেখুন অথবা অর্ডার ট্র্যাক করুন।",
      links: [
        { label: "কৃষি গাইড", href: "/guides" },
        { label: "দোকান দেখুন", href: "/shop" },
        { label: "অর্ডার ট্র্যাক করুন", href: "/track-order" },
      ],
    });
  } catch {
    return NextResponse.json(
      { message: "চ্যাট বার্তা পাঠানো যায়নি।" },
      { status: 500 }
    );
  }
}
