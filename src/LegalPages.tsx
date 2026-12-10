import React from "react";

const COMPANY = "Vidora";
const SUPPORT_EMAIL = "choudharychinki163@gmail.com"; // CHANGE: a real email you read
const CITY = "Hyderabad"; // CHANGE: for example "Hyderabad"
const UPDATED = "December 2026";

type Section = { title: string; body: string[] };

const PRIVACY: Section[] = [
  {
    title: "Who we are",
    body: [
      `${COMPANY} turns text and PDFs into narrated, animated videos. This policy explains what personal information we collect and how we use it.`,
      `Questions? Write to ${SUPPORT_EMAIL}.`,
    ],
  },
  {
    title: "Information we collect",
    body: [
      "Account details: your name, email address and password. Your password is used only to log you in.",
      "Your content: the text, PDFs, voice recordings and pictures you give us, and the videos created from them.",
      "Usage details: your plan, how many videos you have made this month, and a login token stored in your browser so you stay signed in.",
      "Payments are handled by Razorpay. We do not see or store your card details.",
    ],
  },
  {
    title: "How we use your information",
    body: [
      "To create your account, send your verification code, make your videos, manage your plan and payments, keep the service secure, and answer your messages.",
      "We do not sell your personal information.",
    ],
  },
  {
    title: "Who we share it with",
    body: [
      "We use trusted service providers to run Vidora: an AI text service to write scripts from your text, a voice service to create narration, an email service to send verification codes, Razorpay for payments, Pixabay for stock picture search (only your search words are sent), and cloud hosting providers to run the website and store files.",
      "These providers receive only what they need to do their job. We may also share information if the law requires it.",
    ],
  },
  {
    title: "How long we keep it",
    body: [
      "We keep your account and videos while your account exists. Files may also be removed when we update or move our systems.",
      `You can ask us to delete your account and files at any time by emailing ${SUPPORT_EMAIL}.`,
    ],
  },
  {
    title: "Your rights",
    body: [
      `You can ask to see, correct or delete the personal information we hold about you by emailing ${SUPPORT_EMAIL}. We will reply within a reasonable time.`,
    ],
  },
  {
    title: "Security",
    body: [
      "We take reasonable steps to protect your information, but no online service can be completely secure. Please keep your password private.",
    ],
  },
  {
    title: "Children",
    body: [`${COMPANY} is not meant for people under 18.`],
  },
  {
    title: "Changes",
    body: ["We may update this policy. The date at the top shows the latest version."],
  },
];

const TERMS: Section[] = [
  {
    title: "Using Vidora",
    body: [
      `By creating an account or using ${COMPANY}, you agree to these terms. You must be at least 18 years old.`,
    ],
  },
  {
    title: "Your account",
    body: [
      "Give correct information and keep your password private. You are responsible for what happens under your account.",
    ],
  },
  {
    title: "Your content and your videos",
    body: [
      "You keep ownership of the text, files, recordings and pictures you upload. You give us permission to process them only to run the service for you.",
       "You must have the right to use everything you upload, including pictures.",
      "Videos are written by AI and can contain mistakes. Check facts before you publish or rely on a video.",
    ],
  },
  {
    title: "What you must not do",
    body: [
      "Do not use Vidora for anything illegal, hateful, harmful or misleading, or to infringe someone else's rights.",
      "Do not try to break, overload or misuse the service, or use it to send spam.",
    ],
  },
  {
    title: "Plans, billing and cancellation",
    body: [
      "Vidora has a free plan and paid monthly plans. Prices and limits are shown on the Pricing page. Paid plans renew every month through Razorpay until cancelled.",
      `To cancel, email ${SUPPORT_EMAIL}. Your plan stays active until the end of the period you already paid for.`,
      "Monthly video limits reset each billing period.",
    ],
  },
  {
    title: "Refunds",
    body: [
      "Payments are generally not refundable once a billing period has started.",
      `If you were charged twice, or charged but your plan was not activated, email ${SUPPORT_EMAIL} within 7 days and we will fix it or refund you.`,
    ],
  },
  {
    title: "Third-party content",
    body: [
      "Stock pictures found in the editor come from Pixabay and are used under the Pixabay content license. Pictures you upload must be pictures you are allowed to use.",
    ],
  },
  {
    title: "Availability and changes",
    body: [
      "We try to keep Vidora running but cannot promise it will always be available or error-free. We may change or remove features.",
    ],
  },
  {
    title: "Liability",
    body: [
      `${COMPANY} is provided "as is". To the extent the law allows, we are not responsible for indirect losses, lost profits, or lost files. Keep your own copy of videos you care about.`,
    ],
  },
  {
    title: "Ending your account",
    body: [
      "You can stop using Vidora at any time. We may suspend accounts that break these terms.",
    ],
  },
  {
    title: "Law and contact",
    body: [
      `These terms follow the laws of India, and the courts of ${CITY} have jurisdiction.`,
      `Contact: ${SUPPORT_EMAIL}.`,
    ],
  },
];

const LegalPage: React.FC<{ kind: "privacy" | "terms"; onBack: () => void }> = ({ kind, onBack }) => {
  const isPrivacy = kind === "privacy";
  const sections = isPrivacy ? PRIVACY : TERMS;
  return (
    <article className="article-page legal-page">
      <button className="nav-btn outline" onClick={onBack}>
        ← Back
      </button>
      <h1 className="article-title">{isPrivacy ? "Privacy Policy" : "Terms of Service"}</h1>
      <div className="article-meta">Last updated: {UPDATED}</div>
      {sections.map((sec, i) => (
        <div key={i}>
          <h2>{i + 1}. {sec.title}</h2>
          {sec.body.map((p, j) => (
            <p key={j} className="article-text">{p}</p>
          ))}
        </div>
      ))}
    </article>
  );
};

export default LegalPage;