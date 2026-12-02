import { resolve } from "node:path";
import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";

const EMAIL_DIR = resolve(process.cwd(), "app/emails");

type RenderedMail = {
  html: string;
};

type MailOptions = {
  preheader: string;
  title: string;
  text: string;
  buttonUrl?: string;
  buttonText?: string;
};

const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

/**
 * Replaces the build-time placeholders with escaped, runtime values.
 * Unknown placeholders are left untouched so a template/mail.ts mismatch
 * fails loudly instead of shipping broken content.
 */
const fillTemplate = (template: string, values: Record<string, string>) => {
  const html = template.replaceAll(
    /%%([A-Z_]+)%%/g,
    (placeholder, key: string) =>
      key in values ? escapeHtml(values[key]!) : placeholder,
  );

  if (/%%[A-Z_]+%%/.test(html)) {
    throw new Error("Email template contains unfilled placeholders");
  }

  return html;
};

const renderEmail = async (
  template: "action" | "message",
  values: Record<string, string>,
): Promise<RenderedMail> => {
  if (import.meta.dev) {
    // In development Maizzle's build output does not exist yet, so render the
    // real SFC on demand. Production uses the precompiled server asset below.
    const { render } = await import("@maizzle/framework");
    const props =
      template === "action"
        ? {
            preheader: values.PREHEADER!,
            title: values.TITLE!,
            text: values.TEXT!,
            buttonUrl: values.BUTTON_URL!,
            buttonText: values.BUTTON_TEXT!,
          }
        : {
            preheader: values.PREHEADER!,
            title: values.TITLE!,
            text: values.TEXT!,
          };

    const { html } = await render(resolve(EMAIL_DIR, `${template}.vue`), {
      props,
    });

    return { html };
  }

  const source = await useStorage("assets:server").getItem<string>(
    `emails:${template}.html`,
  );

  if (!source) {
    throw new Error(`Compiled email template not found: ${template}`);
  }

  return { html: fillTemplate(source, values) };
};

export const sendEmail = async (
  to: string | string[],
  subject: string,
  text: string,
  mail?: RenderedMail,
) => {
  if (import.meta.dev || import.meta.test) {
    const recipients = Array.isArray(to) ? to.join(", ") : to;
    console.log(
      `[MAIL] Sending email to: ${recipients}, subject: ${subject}, text: ${text}, html: ${mail?.html}`,
    );
    return;
  }

  const sesClient = new SESClient({
    region: process.env.AWS_REGION,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    },
  });

  const params = {
    Source: `${process.env.AWS_FROM_NAME} <${process.env.AWS_FROM_EMAIL}>`,
    Destination: {
      ToAddresses: Array.isArray(to) ? to : [to],
    },
    Message: {
      Subject: {
        Charset: "UTF-8",
        Data: subject,
      },
      Body: {
        Html: {
          Charset: "UTF-8",
          Data:
            mail?.html ??
            (await renderMessage({ preheader: subject, title: subject, text }))
              .html,
        },
        Text: {
          Charset: "UTF-8",
          Data: text,
        },
      },
    },
    ...(process.env.AWS_REPLY_TO_EMAIL
      ? { ReplyToAddresses: [process.env.AWS_REPLY_TO_EMAIL] }
      : {}),
    ...(process.env.AWS_SES_CONFIGURATION_SET
      ? { ConfigurationSetName: process.env.AWS_SES_CONFIGURATION_SET }
      : {}),
  };
  const command = new SendEmailCommand(params);
  await sesClient.send(command);
};

const renderAction = (options: MailOptions) => {
  if (!options.buttonUrl || !options.buttonText) {
    throw new Error("Action emails require both buttonUrl and buttonText");
  }

  return renderEmail("action", {
    PREHEADER: options.preheader,
    TITLE: options.title,
    TEXT: options.text,
    BUTTON_URL: options.buttonUrl,
    BUTTON_TEXT: options.buttonText,
  });
};

const renderMessage = (options: MailOptions) =>
  renderEmail("message", {
    PREHEADER: options.preheader,
    TITLE: options.title,
    TEXT: options.text,
  });

export const generateActionMail = (
  preheader: string,
  title: string,
  text: string,
  buttonUrl: string,
  buttonText: string,
) => renderAction({ preheader, title, text, buttonUrl, buttonText });

export const generateMessageMail = (
  preheader: string,
  title: string,
  text: string,
) => renderMessage({ preheader, title, text });
