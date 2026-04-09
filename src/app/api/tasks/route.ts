const NOTION_API_KEY = process.env.NOTION_API_KEY!.trim();
const DATABASE_ID = process.env.NOTION_DATABASE_ID!.trim();

const headers = {
  Authorization: `Bearer ${NOTION_API_KEY}`,
  "Notion-Version": "2022-06-28",
  "Content-Type": "application/json",
};

export async function POST(request: Request) {
  const { title, dueDate, status } = await request.json();

  if (!title || typeof title !== "string") {
    return Response.json({ error: "タイトルは必須です" }, { status: 400 });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const properties: Record<string, any> = {
    タスク名: {
      title: [{ text: { content: title } }],
    },
  };

  if (status) {
    properties["ステータス"] = {
      select: { name: status },
    };
  }

  if (dueDate) {
    properties["日付"] = {
      date: { start: dueDate },
    };
  }

  try {
    const res = await fetch("https://api.notion.com/v1/pages", {
      method: "POST",
      headers,
      body: JSON.stringify({
        parent: { database_id: DATABASE_ID },
        properties,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      return Response.json(
        { error: data.message || "Notion APIエラー" },
        { status: res.status }
      );
    }

    return Response.json({ success: true, id: data.id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const res = await fetch(
      `https://api.notion.com/v1/databases/${DATABASE_ID}`,
      { headers }
    );

    const data = await res.json();

    if (!res.ok) {
      return Response.json(
        { error: data.message || "Notion APIエラー" },
        { status: res.status }
      );
    }

    const properties = data.properties ?? {};
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const selectProp = Object.values(properties).find(
      (p: any) => (p as any).type === "select"
    ) as any;

    let statusOptions: string[] = [];
    if (selectProp?.select?.options) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      statusOptions = selectProp.select.options.map((o: any) => o.name);
    }

    return Response.json({ statusOptions });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  }
}
