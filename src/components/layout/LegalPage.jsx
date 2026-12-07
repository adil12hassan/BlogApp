import Navbar from "./Navbar";
import Footer from "./Footer";
import SEOHead from "../seo/SEOHead";

const copy = {
  privacy: {
    title: "Privacy Policy",
    description:
      "Learn what account, profile, and activity information Hassan processes and how it is used to provide the website.",
    sections: [
      [
        "Information you provide",
        "When you create a reader account, we process your name, email address, and password. Passwords are stored as password hashes, not as readable passwords. You may also provide a profile image, profile details, comments, and messages through the contact form.",
      ],
      [
        "Account activity",
        "To provide reader features, the website stores your bookmarks, reactions, comments, and reading history with your account. Administrators can manage published website content. Do not include sensitive personal information in public comments or contact messages.",
      ],
      [
        "How information is used",
        "Information is used to create and secure accounts, provide profile and reading features, display submitted comments, respond to contact requests, maintain the website, and protect it from misuse. Session authentication uses an HttpOnly cookie and a server-side session record.",
      ],
      [
        "Service providers and storage",
        "The website uses hosting, database, and email service providers to operate and respond to requests. Public blog lists may be temporarily cached to improve loading. Account information and session records are handled separately from that public-content cache. Service providers process information as needed to provide their services.",
      ],
      [
        "Retention and requests",
        "Account and activity data is retained while needed to provide the service and maintain security. You can request access, correction, or deletion of your account information by emailing syedadilhassan06@gmail.com. Some records may need to be retained where required for security or legal obligations.",
      ],
      [
        "External links and security",
        "Pages may link to third-party websites. Their privacy practices are controlled by those sites. We use reasonable safeguards, including protected session cookies and server-side access checks, but no internet transmission or storage method can be guaranteed completely secure.",
      ],
      [
        "Changes and contact",
        "This policy may be updated as the website changes. The latest revision date appears below. For privacy questions or requests, contact Adil Hassan at syedadilhassan06@gmail.com.",
      ],
    ],
  },
  terms: {
    title: "Terms of Use",
    description:
      "Terms covering reader accounts, comments, website content, courses, books, and external purchase or enrollment links on Hassan.",
    sections: [
      [
        "Using the website",
        "Use the website lawfully and do not attempt to disrupt it, bypass access controls, probe accounts, upload malicious content, or interfere with other visitors. You are responsible for keeping your account credentials confidential and for activity under your account.",
      ],
      [
        "Accounts and submitted content",
        "Provide accurate account information and use only accounts you are authorized to access. You remain responsible for comments and information you submit. Do not post unlawful, abusive, deceptive, infringing, or private information about another person. We may remove content or restrict accounts when needed to protect visitors or the service.",
      ],
      [
        "Website materials",
        "Unless a page states otherwise, website articles, designs, and original learning materials belong to Adil Hassan or their credited owners. You may read and share links for personal, non-commercial use. Copying, republishing, selling, or adapting materials requires permission from the rights holder. Third-party names, logos, and media remain with their respective owners.",
      ],
      [
        "Courses, books, prices, and external services",
        "Course and book listings may be free or paid and may link to an external enrollment, preview, download, or purchase service. Unless a checkout is explicitly provided on this website, payment and fulfillment are handled by the linked provider under its terms. Check the provider’s price, availability, refund rules, and privacy terms before completing a transaction. Listing details may change.",
      ],
      [
        "Availability and educational information",
        "The website and its materials are provided for general educational and informational use. Content may contain errors or become outdated and is not a guarantee of a particular result. We may change, suspend, or remove pages and features as the website evolves.",
      ],
      [
        "Liability and third-party links",
        "To the extent permitted by applicable law, the website is provided without a promise that it will always be available, error-free, or suitable for a particular purpose. We are not responsible for the content, products, or practices of external websites; visiting them is your choice. Nothing in these terms removes rights that cannot legally be limited.",
      ],
      [
        "Changes and contact",
        "We may revise these terms when features or requirements change. Continued use after a revision means the updated terms apply to future use. Questions can be sent to syedadilhassan06@gmail.com.",
      ],
    ],
  },
  cookies: {
    title: "Cookie Policy",
    description:
      "Details about the essential HttpOnly sign-in cookie and browser-only display preference used by Hassan.",
    sections: [
      [
        "Essential session cookie",
        "When you sign in as a reader or administrator, the server sets a cookie named cwh_session so protected account and admin pages can verify your session. The cookie is HttpOnly, so page scripts cannot read it. It is marked Secure in production, uses the configured SameSite policy, and expires after the session lifetime. Signing out invalidates the server-side session and clears the cookie.",
      ],
      [
        "Display preference",
        "The website may save your light or dark theme preference in this browser’s local storage. This is a display setting, not an authentication token, and it is not a cookie. You can clear it in your browser’s site data.",
      ],
      [
        "Managing cookies",
        "You can block or clear cookies in your browser. If you block the essential session cookie, sign-in and protected account features will not work. Clearing it signs you out.",
      ],
      [
        "Changes and contact",
        "This policy may change when the website’s features change. For questions, contact Adil Hassan at syedadilhassan06@gmail.com.",
      ],
    ],
  },
};

export default function LegalPage({ type }) {
  const page = copy[type];
  return (
    <>
      <SEOHead
        title={page.title}
        description={page.description}
        url={`/${type}`}
      />
      <Navbar />
      <main
        id="main-content"
        tabIndex={-1}
        className="container-page min-h-[55vh] py-12 md:py-16"
      >
        <article className="card mx-auto max-w-3xl p-6 md:p-12">
          <p className="section-eyebrow">Hassan policies</p>
          <h1 className="text-3xl font-extrabold text-ink dark:text-ink-dark">
            {page.title}
          </h1>
          <div className="mt-8 space-y-7">
            {page.sections.map(([heading, body]) => (
              <section key={heading}>
                <h2 className="text-lg font-bold text-ink dark:text-ink-dark">
                  {heading}
                </h2>
                <p className="mt-2 leading-7 text-ink-soft dark:text-ink-dark-soft">
                  {body}
                </p>
              </section>
            ))}
          </div>
          <p className="mt-9 border-t border-border pt-5 text-sm text-ink-muted dark:border-border-dark dark:text-ink-dark-muted">
            Last updated: October 12, 2026
          </p>
        </article>
      </main>
      <Footer />
    </>
  );
}
