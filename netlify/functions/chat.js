
export default async (request) => {
  if (request.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  try {
    const { message } = await request.json();

    if (!message || typeof message !== "string") {
      return new Response("پیام خالی است", { status: 400 });
    }

    const apiKey = Netlify.env.get("OPENAI_API_KEY");

    if (!apiKey) {
      return new Response("کلید API تنظیم نشده است", { status: 500 });
    }

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        instructions: "تو مهراوین هستی؛ دستیار فارسی‌زبان، مودب، آرام و مفید. پاسخ‌ها را به فارسی و روشن بده.",
        input: message
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return new Response(JSON.stringify({ error: "خطا در ارتباط با هوش مصنوعی" }), {
        status: response.status,
        headers: { "Content-Type": "application/json" }
      });
    }

    const answer = data.output
      ?.flatMap(item => item.content || [])
      .find(item => item.type === "output_text")?.text || "پاسخی دریافت نشد.";

    return new Response(JSON.stringify({ answer }), {
      headers: { "Content-Type": "application/json" }
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: "خطای داخلی مهراوین" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};

