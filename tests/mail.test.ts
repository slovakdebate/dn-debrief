import { describe, expect, it, vi } from "vite-plus/test";
import { generateActionMail, generateMessageMail } from "../server/utils/mail";

const templates: Record<string, string> = {
  "emails:action.html":
    '<a href="%%BUTTON_URL%%">%%BUTTON_TEXT%%</a><p>%%TITLE%% %%TEXT%% %%PREHEADER%%</p>',
  "emails:message.html":
    "<h1>%%TITLE%%</h1><p>%%TEXT%%</p><div>%%PREHEADER%%</div>",
};

vi.stubGlobal("useStorage", () => ({
  getItem: async (key: string) => templates[key] ?? null,
}));

describe("transactional mail templates", () => {
  it("fills message placeholders and escapes user content", async () => {
    const { html } = await generateMessageMail(
      "Preheader & more",
      "<Title>",
      'Text with "quotes" & <tags>',
    );

    expect(html).toContain("&lt;Title&gt;");
    expect(html).toContain("Text with &quot;quotes&quot; &amp; &lt;tags&gt;");
    expect(html).toContain("Preheader &amp; more");
    expect(html).not.toContain("%%");
  });

  it("fills action placeholders, including the button URL", async () => {
    const { html } = await generateActionMail(
      "Preheader",
      "Title",
      "Text",
      "https://example.com/verify?token=a&b=c",
      "Confirm",
    );

    expect(html).toContain('href="https://example.com/verify?token=a&amp;b=c"');
    expect(html).toContain(">Confirm</a>");
    expect(html).not.toContain("%%");
  });

  it("requires both button fields for action mail", () => {
    expect(() =>
      generateActionMail("Preheader", "Title", "Text", "", "Confirm"),
    ).toThrow("Action emails require both buttonUrl and buttonText");
  });
});
