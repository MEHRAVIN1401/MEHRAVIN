
const CONFIG = {
  model: "@cf/google/gemma-4-26b-a4b-it",
  maxMessageLength: 8000
};

const MEHRAVIN_PROMPT = `
تو مهراوین هستی؛ یک دستیار هوشمند فارسی‌زبان،
مودب، آرام، دقیق و مفید.
به زبان کاربر پاسخ بده.
اگر کاربر فارسی صحبت کرد، فارسی روان استفاده کن.
در پاسخ‌ها روشن، صادق و مسئولانه باش.
اگر پاسخ را نمی‌دانی، صادقانه بگو.
`;

async function handleChat(request, env) {
  if (!env.AI) {
    return Response.json(
      { error: "اتصال هوش مصنوعی برقرار نیست" },
      { status: 500 }
    );
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "درخواست نامعتبر است" },
      { status: 400 }
    );
  }

  const message = body.message;

  if (typeof message !== "string" || !message.trim()) {
    return Response.json(
      { error: "لطفاً پیام خود را وارد کن" },
      { status: 400 }
    );
  }

  if (message.length > CONFIG.maxMessageLength) {
    return Response.json(
      { error: "پیام بیش از حد طولانی است" },
      { status: 413 }
    );
  }

  try {
    const result = await env.AI.run(CONFIG.model, {
      messages: [
        { role: "system", content: MEHRAVIN_PROMPT },
        { role: "user", content: message.trim() }
      ],
      chat_template_kwargs: {
        enable_thinking: false
      }
    });

    console.log(
      "Mehravin AI result keys:",
      result && typeof result === "object"
        ? Object.keys(result)
        : typeof result
    );

    const answer =
      typeof result === "string"
        ? result
        : result?.choices?.[0]?.message?.content ??
          result?.response ??
          result?.output_text ??
          result?.text;

    if (typeof answer !== "string" || !answer.trim()) {
      throw new Error("AI returned no usable text");
    }

    return Response.json({ answer: answer.trim() });

  } catch (error) {
    console.error("Mehravin AI diagnostic:", {
      name: error?.name,
      message: error?.message,
      stack: error?.stack
    });

    throw error;
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (
      url.pathname === "/api/chat" ||
      url.pathname === "/.netlify/functions/chat"
    ) {
      if (request.method !== "POST") {
        return Response.json(
          { error: "درخواست نامعتبر است" },
          { status: 405 }
        );
      }

      try {
        return await handleChat(request, env);
      } catch (error) {
        console.error("Mehravin error:", {
          name: error?.name,
          message: error?.message,
          stack: error?.stack
        });

        return Response.json(
          { error: "ارتباط با هوش مصنوعی برقرار نشد" },
          { status: 502 }
        );
      }
    }

    return env.ASSETS.fetch(request);
  }
};
