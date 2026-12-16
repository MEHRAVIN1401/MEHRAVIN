

export default async (request) => {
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
      return new Response(
        JSON.stringify({ error: "پیام خالی است" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    const apiKey = Netlify.env.get("OPENAI_API_KEY");

    if (!apiKey) {
      console.error("OPENAI_API_KEY is missing");

      return new Response(
        JSON.stringify({ error: "کلید هوش مصنوعی تنظیم نشده است" }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" }
        }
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
      console.error("OpenAI API Error:", data.error || data);

      return new Response(
        JSON.stringify({
          error: "ارتباط با هوش مصنوعی برقرار نشد",
          details: data.error?.message || "خطای سرویس هوش مصنوعی"
        }),
        {
          status: 502,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    const answer =
      data.output_text ||
      data.output
        ?.flatMap(item => item.content || [])
        .find(item => item.type === "output_text")?.text;

    if (!answer) {
      console.error("No text found in OpenAI response");

      return new Response(
        JSON.stringify({ error: "پاسخی دریافت نشد" }),
        {
          status: 502,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    return new Response(
      JSON.stringify({ answer }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" }
      }
    );

  } catch (error) {
    console.error("Mehravin Function Error:", error);

    return new Response(
      JSON.stringify({ error: "خطای داخلی مهراوین" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" }
      }
    );
  }
};
