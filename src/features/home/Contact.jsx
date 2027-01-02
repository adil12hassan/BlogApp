import { useState } from "react";
import { useLocation } from "react-router-dom";
import SectionTitle from "../../components/ui/SectionTitle";
import { apiRequest } from "../../services/apiClient";

const MAX_CHARS = 500;

const contactInfo = [
  {
    icon: "fa-solid fa-envelope",
    label: "Email",
    value: "syedadilhassan06@gmail.com",
    href: "mailto:syedadilhassan06@gmail.com",
  },
  {
    icon: "fa-solid fa-phone",
    label: "Phone",
    value: "+92 328 151 1293",
    href: "tel:+923281511293",
  },
  {
    icon: "fa-solid fa-location-dot",
    label: "Location",
    value: "Faisalabad, Pakistan",
  },
];

const socials = [
  {
    href: "https://github.com/syedadilhassan/",
    icon: "fa-brands fa-github",
    label: "GitHub",
  },
  {
    href: "https://www.linkedin.com/in/syedadilhassan/",
    icon: "fa-brands fa-linkedin-in",
    label: "LinkedIn",
  },
  {
    href: "https://www.instagram.com/adil12hassan/",
    icon: "fa-brands fa-instagram",
    label: "Instagram",
  },
  {
    href: "https://twitter.com/adilhassan107",
    icon: "fa-brands fa-x-twitter",
    label: "Twitter/X",
  },
];

export default function Contact() {
  const location = useLocation();
  const requestedService = location.state?.service || "";
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: requestedService ? `Project inquiry: ${requestedService}` : "",
    message: requestedService
      ? `I'm interested in ${requestedService}. Here are my project details:\n`
      : "",
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ msg: "", type: "" });
  const [loading, setLoading] = useState(false);

  const charCount = formData.message.length;

  const validateField = (name, value) => {
    const val = value.trim();
    if (!val) return "This field is required";
    if (name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val))
      return "Invalid email";
    if (name === "name" && val.length < 2) return "Name too short";
    if (name === "message" && val.length < 10) return "Message too short";
    return "";
  };

  const validateAll = () => {
    const newErrors = {};
    Object.keys(formData).forEach((key) => {
      const err = validateField(key, formData[key]);
      if (err) newErrors[key] = err;
    });
    setErrors(newErrors);
    const firstInvalid = Object.keys(newErrors)[0];
    if (firstInvalid) document.getElementById(firstInvalid)?.focus();
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "message" && value.length > MAX_CHARS) return;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    const err = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: err }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    if (!validateAll()) {
      setStatus({
        msg: "Please fix the errors above before submitting.",
        type: "error",
      });
      return;
    }

    setStatus({ msg: "", type: "" });
    setLoading(true);
    try {
      await apiRequest("/send-email", { method: "POST", body: formData });
      setStatus({
        msg: "Message sent. Thank you for getting in touch!",
        type: "success",
      });
      setFormData({ name: "", email: "", subject: "", message: "" });
      setErrors({});
    } catch (error) {
      setStatus({ msg: error.message, type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const fieldClass = (name) =>
    `field-input ${errors[name] ? "field-error" : formData[name] ? "field-valid" : ""}`;

  return (
    <section id="contact" className="section">
      <div className="container-page">
        <SectionTitle
          eyebrow="07 / YOUR NEXT CHAPTER"
          heading="Have an idea?"
          accent="Let’s build it."
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14">
          {/* LEFT */}
          <div>
            <h3 className="text-2xl md:text-3xl font-bold text-ink dark:text-ink-dark mb-4">
              Let's Work{" "}
              <span className="text-accent dark:text-accent-dark">
                Together
              </span>
            </h3>
            <p className="text-ink-soft dark:text-ink-dark-soft leading-relaxed mb-8">
              Have a project in mind or need a MERN stack developer for your
              team? Share your goals, ideas, and timeline. Let’s talk through
              the details.
            </p>

            <div className="space-y-5 mb-8">
              {contactInfo.map((item) => (
                <div key={item.label} className="flex items-center gap-4">
                  <div className="h-11 w-11 shrink-0 rounded-xl bg-accent-soft dark:bg-accent-dark-soft text-accent dark:text-accent-dark grid place-items-center">
                    <i className={item.icon}></i>
                  </div>
                  <div>
                    <span className="block text-xs uppercase tracking-wider text-ink-muted dark:text-ink-dark-muted">
                      {item.label}
                    </span>
                    <span className="block break-all font-medium text-ink dark:text-ink-dark">
                      {item.href ? (
                        <a
                          href={item.href}
                          className="underline underline-offset-4 hover:text-accent"
                        >
                          {item.value}
                        </a>
                      ) : (
                        item.value
                      )}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="btn-ghost-icon"
                >
                  <i className={s.icon}></i>
                </a>
              ))}
            </div>
          </div>

          {/* RIGHT: Form */}
          <div className="card min-w-0 p-5 sm:p-7 md:p-8">
            <form
              onSubmit={handleSubmit}
              noValidate
              aria-busy={loading}
              className="space-y-5"
            >
              <p className="text-sm text-ink-muted dark:text-ink-dark-muted">
                All fields are required. A short overview is enough to get
                started.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="name" className="field-label">
                    Full Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    placeholder="Your full name"
                    autoComplete="name"
                    value={formData.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={fieldClass("name")}
                    required
                    disabled={loading}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby="name-error"
                  />
                  <p
                    id="name-error"
                    className="mt-1 text-sm text-red-600 dark:text-red-400"
                  >
                    {errors.name}
                  </p>
                </div>
                <div>
                  <label htmlFor="email" className="field-label">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={fieldClass("email")}
                    required
                    disabled={loading}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby="email-error"
                  />
                  <p
                    id="email-error"
                    className="mt-1 text-sm text-red-600 dark:text-red-400"
                  >
                    {errors.email}
                  </p>
                </div>
              </div>

              <div>
                <label htmlFor="subject" className="field-label">
                  Subject
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  placeholder="Project Discussion"
                  value={formData.subject}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={fieldClass("subject")}
                  required
                  disabled={loading}
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby="subject-error"
                />
                <p
                  id="subject-error"
                  className="mt-1 text-sm text-red-600 dark:text-red-400"
                >
                  {errors.subject}
                </p>
              </div>

              <div>
                <label htmlFor="message" className="field-label">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows="6"
                  placeholder="Tell me about your project..."
                  value={formData.message}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={fieldClass("message")}
                  required
                  disabled={loading}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby="message-error message-count"
                  maxLength={MAX_CHARS}
                />
                <p
                  id="message-error"
                  className="mt-1 text-sm text-red-600 dark:text-red-400"
                >
                  {errors.message}
                </p>
                <p
                  id="message-count"
                  className={`mt-1.5 text-xs text-right ${charCount > MAX_CHARS * 0.9 ? "text-red-500" : charCount > MAX_CHARS * 0.75 ? "text-amber-500" : "text-ink-muted dark:text-ink-dark-muted"}`}
                >
                  {charCount} / {MAX_CHARS}
                </p>
              </div>

              {status.msg && (
                <p
                  role="status"
                  aria-live="polite"
                  className={`text-sm font-medium rounded-lg px-4 py-3 ${status.type === "success" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-red-500/10 text-red-600 dark:text-red-400"}`}
                >
                  {status.msg}
                </p>
              )}

              <button
                type="submit"
                className="btn-primary w-full"
                disabled={loading}
              >
                <span>{loading ? "Sending" : "Send Message"}</span>
                {!loading && (
                  <i className="fa-solid fa-paper-plane text-xs"></i>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
