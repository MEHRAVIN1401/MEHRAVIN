
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat") {
      if (request.method !== "POST") {
        return new Response(
          JSON.stringify({ error: "درخواست نامعتبر است" }),
          {
            status: 405,
            headers: { "Content-Type": "application/json" }
          }
        );
      }

      try {
        const { message } = await request.json();

        if (!message || typeof message !== "string") {
          return Response.json(
            { error: "پیام خالی است" },
            { status: 400 }
          );
        }

        const apiKey = env.OPENAI_API_KEY;

        if (!apiKey) {
          return Response.json(
            { error: "کلید هوش مصنوعی تنظیم نشده است" },
            { status: 500 }
          );
        }

        const response = await fetch(
          "https://api.openai.com/v1/responses",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${apiKey}`
            },
            body: JSON.stringify({
              model: "gpt-4.1-mini",
              instructions:
                "تو مهراوین هستی؛ دستیار فارسی‌زبان، مودب، آرام و مفید. همیشه به فارسی روان و روشن پاسخ بده.",
              input: message
            })
          }
        );

        const data = await response.json();

        if (!response.ok) {
          console.error("OpenAI error:", data.error || data);
          return Response.json(
            { error: "ارتباط با هوش مصنوعی برقرار نشد" },
            { status: 502 }
          );
        }

        const answer =
          data.output_text ||
          data.output
            ?.flatMap(item => item.content || [])
            .find(item => item.type === "output_text")?.text;

        if (!answer) {
          return Response.json(
            { error: "پاسخی دریافت نشد" },
            { status: 502 }
          );
        }

        return Response.json({ answer });

      } catch (error) {
        console.error("Mehravin error:", error);
        return Response.json(
          { error: "خطای داخلی مهراوین" },
          { status: 500 }
        );
      }
    }

    return env.ASSETS.fetch(request);
  }
};
