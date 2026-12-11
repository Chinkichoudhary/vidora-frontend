import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import "./App.css";
import VideoEditor from "./VideoEditor";
import LegalPage from "./LegalPages";

type Tab = "text" | "pdf";
type Screen = "home" | "login" | "signup" | "dashboard" | "pricing" | "article" | "editor" | "privacy" | "terms";

type ProgressStep = {
  id: string;
  label: string;
  status: "waiting" | "active" | "done" | "error";
};

type User = {
  id: number;
  name: string;
  email: string;
};

type VideoRecord = {
  id: number;
  topic: string;
  video_url: string;
  duration_seconds: number;
  scene_count: number;
  created_at: string;
};

type BillingStatus = {
  plan: string;
  subscription_status: string;
  videos_used: number;
  videos_limit: number;
  period_start?: string | null;
  has_audio: boolean;
  languages: string[];
  durations: number[];
  voices_by_language: Record<string, string[]>;
};

const INITIAL_STEPS: ProgressStep[] = [
  { id: "reading", label: "Reading your content", status: "waiting" },
  { id: "script", label: "Writing script with AI", status: "waiting" },
  { id: "voice", label: "Generating voiceover", status: "waiting" },
  { id: "rendering", label: "Rendering video", status: "waiting" },
  { id: "finalizing", label: "Finalizing your video", status: "waiting" },
];

type Article = {
  id: number;
  title: string;
  summary: string;
  image: string;
  readTime: string;
  content: string[];
};

const ARTICLES: Article[] = [
  {
    id: 1,
    title: "How to Start a Faceless YouTube Channel",
    summary: "You don't need a camera or your own voice. Here is how creators build channels with AI narration and animation.",
    image: "/articles/article1.jpg",
    readTime: "4 min read",
    content: [
      "Faceless channels let you share knowledge without appearing on camera. They are popular for education, explainers and storytelling.",
      "Start by choosing a narrow topic you can make many videos about. Consistency matters more than perfection.",
      "Use a tool like Vidora to turn your notes into a narrated, animated video, then upload and repeat on a schedule.",
    ],
  },
  {
    id: 2,
    title: "5 Tips for Better Educational Videos",
    summary: "Short scenes, clear narration and simple visuals help viewers remember what they learn.",
    image: "/articles/article2.jpg",
    readTime: "3 min read",
    content: [
      "Keep each scene focused on one idea. Viewers lose attention when too much appears on screen at once.",
      "Write narration the way you would explain the topic to a friend, in short and clear sentences.",
      "End with a quick summary so the key points stick.",
    ],
  },
  {
    id: 3,
    title: "Narrating Videos in Hindi and Other Languages",
    summary: "Reach a wider audience by publishing the same lesson in more than one language.",
    image: "/articles/article3.jpg",
    readTime: "3 min read",
    content: [
      "The same topic can reach far more people when narrated in their own language.",
      "Pick a voice that matches the tone of your content. A calm voice suits lessons, an energetic one suits quick tips.",
      "Publish each language as a separate video so viewers can find it in search.",
    ],
  },
];

const API = "https://vidora-backend-app-production-2235.up.railway.app";

const PLAN_DISPLAY: Record<string, { name: string; price: string; features: string[] }> = {
  free: {
    name: "Free",
    price: "₹0",
    features: ["1 video per month", "3 minute videos", "No narration or voice", "Basic support"],
  },
  basic: {
    name: "Basic",
    price: "₹199",
    features: ["5 videos per month", "1, 3, 5 or 7 minute videos", "5 voices • Hindi & English", "Email support"],
  },
  premium: {
    name: "Premium",
    price: "₹499",
    features: ["22 videos per month", "1 to 20 minute videos", "All voices • All languages", "Priority support"],
  },
};

const VOICE_LABELS: Record<string, string> = {
  "en-US-AriaNeural": "Aria (US English)",
  "en-US-GuyNeural": "Guy (US English)",
  "en-IN-NeerjaNeural": "Neerja (Indian English)",
  "hi-IN-SwaraNeural": "Swara (Hindi)",
  "hi-IN-MadhurNeural": "Madhur (Hindi)",
  "es-ES-ElviraNeural": "Elvira (Spanish)",
  "es-ES-AlvaroNeural": "Alvaro (Spanish)",
  "fr-FR-DeniseNeural": "Denise (French)",
  "fr-FR-HenriNeural": "Henri (French)",
  "de-DE-KatjaNeural": "Katja (German)",
  "de-DE-ConradNeural": "Conrad (German)",
  "ta-IN-PallaviNeural": "Pallavi (Tamil)",
  "ta-IN-ValluvarNeural": "Valluvar (Tamil)",
  "te-IN-ShrutiNeural": "Shruti (Telugu)",
  "te-IN-MohanNeural": "Mohan (Telugu)",
  "ja-JP-NanamiNeural": "Nanami (Japanese)",
  "ja-JP-KeitaNeural": "Keita (Japanese)",
};

function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<Tab>("text");
  const [textInput, setTextInput] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [steps, setSteps] = useState<ProgressStep[]>(INITIAL_STEPS);
  const [error, setError] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoDuration, setVideoDuration] = useState<number | null>(null);
  const [videoSize, setVideoSize] = useState<string | null>(null);
  const [generatingDuration, setGeneratingDuration] = useState<number | null>(null);

  const [loginName, setLoginName] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirm, setSignupConfirm] = useState("");
  const [signupStep, setSignupStep] = useState<"form" | "otp">("form");
  const [signupOtp, setSignupOtp] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [signupInfo, setSignupInfo] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [signupError, setSignupError] = useState<string | null>(null);
  const [signupLoading, setSignupLoading] = useState(false);

  const [myVideos, setMyVideos] = useState<VideoRecord[]>([]);
  const [videosLoading, setVideosLoading] = useState(false);
  const [currentJobId, setCurrentJobId] = useState<string | null>(null);
  const [playDemo, setPlayDemo] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [billingStatus, setBillingStatus] = useState<BillingStatus | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<string>("english");
  const [selectedVoice, setSelectedVoice] = useState<string>("");
  const [selectedDuration, setSelectedDuration] = useState<number>(3);
  const [subscribeLoading, setSubscribeLoading] = useState<string | null>(null);
  const [subscribeError, setSubscribeError] = useState<string | null>(null);
  const generatorSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  useEffect(() => {
    const savedToken = localStorage.getItem("vidora_token");
    const savedUser = localStorage.getItem("vidora_user");

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));

      (async () => {
        try {
          const res = await fetch(API + "/billing/status", {
            headers: {
              Authorization: "Bearer " + savedToken,
            },
          });

          if (!res.ok) return;

          const data: BillingStatus = await res.json();
          setBillingStatus(data);
        } catch {}
      })();
    }
  }, []);

  // Resend countdown
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  // open the legal pages from a link like /#privacy
  useEffect(() => {
    const h = window.location.hash.replace("#", "");
    if (h === "privacy" || h === "terms") setScreen(h);
  }, []);

  const saveAuth = (tok: string, usr: User) => {
    setToken(tok);
    setUser(usr);
    setAuthNotice(null);
    localStorage.setItem("vidora_token", tok);
    localStorage.setItem("vidora_user", JSON.stringify(usr));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setBillingStatus(null);
    localStorage.removeItem("vidora_token");
    localStorage.removeItem("vidora_user");
    setScreen("home");
  };

  const requireLogin = () => {
    setAuthNotice("Please sign up or log in to generate your video.");
    setScreen("signup");
  };

  const openLegal = (kind: "privacy" | "terms") => {
    window.location.hash = kind;
    setScreen(kind);
    window.scrollTo(0, 0);
  };

  const scrollToSection = (id: string) => {
    setScreen("home");
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  const openArticle = (article: Article) => {
    setSelectedArticle(article);
    setScreen("article");
    window.scrollTo(0, 0);
  };

  const loadMyVideos = async (tok?: string) => {
    const useToken = tok || token;
    if (!useToken) return;
    setVideosLoading(true);
    try {
      const res = await fetch(API + "/my-videos", {
        headers: { Authorization: "Bearer " + useToken },
      });
      const data = await res.json();
      setMyVideos(data.videos || []);
    } catch {
      setMyVideos([]);
    } finally {
      setVideosLoading(false);
    }
  };

  const loadBillingStatus = useCallback(async (tok?: string) => {
    const useToken = tok || token;
    if (!useToken) return;

    try {
      const res = await fetch(API + "/billing/status", {
        headers: { Authorization: "Bearer " + useToken },
      });

      if (!res.ok) {
        setBillingStatus(null);
        return;
      }

      const data: BillingStatus = await res.json();
      setBillingStatus(data);

      if (data.languages && data.languages.length > 0) {
        setSelectedLanguage((prevLang) => {
          const lang = data.languages.includes(prevLang)
            ? prevLang
            : data.languages[0];

          const voices = data.voices_by_language?.[lang] || [];

          setSelectedVoice((prevVoice) =>
            voices.includes(prevVoice) ? prevVoice : voices[0] || ""
          );

          return lang;
        });
      }

      if (data.durations && data.durations.length > 0) {
        setSelectedDuration((prev) =>
          data.durations.includes(prev) ? prev : data.durations[0]
        );
      }
    } catch {
      setBillingStatus(null);
    }
  }, [token]);

  const handleLanguageChange = (lang: string) => {
    setSelectedLanguage(lang);
    const voices = billingStatus?.voices_by_language?.[lang] || [];
    setSelectedVoice(voices[0] || "");
  };

  const handleLogin = async () => {
    setLoginLoading(true);
    setLoginError(null);
    try {
      const res = await fetch(API + "/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Login failed");

      const enteredName = loginName.trim().toLowerCase();
      const accountName = String(data.user.name || "").trim().toLowerCase();
      if (enteredName !== accountName) {
        throw new Error("Name does not match this account");
      }

      saveAuth(data.token, data.user);
      setLoginName("");
      setLoginEmail("");
      setLoginPassword("");
      setScreen("dashboard");
      loadMyVideos(data.token);
      loadBillingStatus(data.token);
    } catch (err: any) {
      setLoginError(err.message);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSendOtp = async () => {
    setSignupError(null);
    setSignupInfo(null);

    if (signupPassword.length < 6) {
      setSignupError("Password must be at least 6 characters");
      return;
    }
    if (signupPassword !== signupConfirm) {
      setSignupError("Passwords do not match");
      return;
    }

    setSignupLoading(true);
    try {
      const res = await fetch(API + "/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: signupName.trim(),
          email: signupEmail.trim(),
          password: signupPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Could not send the code");

      setSignupOtp("");
      setResendCooldown(60);
      setSignupStep("otp");
    } catch (err: any) {
      setSignupError(err.message);
    } finally {
      setSignupLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setSignupError(null);
    setSignupInfo(null);
    setSignupLoading(true);
    try {
      const res = await fetch(API + "/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: signupName.trim(),
          email: signupEmail.trim(),
          password: signupPassword,
          otp: signupOtp.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Verification failed");

      saveAuth(data.token, data.user);
      setSignupName("");
      setSignupEmail("");
      setSignupPassword("");
      setSignupConfirm("");
      setSignupOtp("");
      setSignupStep("form");
      setScreen("dashboard");
      loadMyVideos(data.token);
      loadBillingStatus(data.token);
    } catch (err: any) {
      setSignupError(err.message);
    } finally {
      setSignupLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setSignupError(null);
    setSignupInfo(null);
    try {
      const res = await fetch(API + "/auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: signupEmail.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Could not resend the code");
      setResendCooldown(60);
      setSignupInfo("A new code has been sent to your email.");
    } catch (err: any) {
      setSignupError(err.message);
    }
  };

  const handleChangeEmail = () => {
    setSignupStep("form");
    setSignupOtp("");
    setSignupError(null);
    setSignupInfo(null);
  };

  const handleSubscribe = async (planKey: "basic" | "premium") => {
    if (!token) {
      setScreen("login");
      return;
    }
    setSubscribeLoading(planKey);
    setSubscribeError(null);
    try {
      const res = await fetch(API + "/billing/create-subscription", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({ plan: planKey }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Could not start subscription");

      const win = window as any;
      if (!win.Razorpay) {
        throw new Error("Payment system is still loading. Please try again in a moment.");
      }

      const rzp = new win.Razorpay({
        key: data.razorpay_key_id,
        subscription_id: data.subscription_id,
        name: "Vidora",
        description:
          planKey === "basic" ? "Vidora Basic Plan - Monthly" : "Vidora Premium Plan - Monthly",
        theme: { color: "#6366f1" },
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
        },
        handler: async (response: any) => {
          try {
            const verifyRes = await fetch(API + "/billing/verify-subscription", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + token,
              },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_subscription_id: response.razorpay_subscription_id,
                razorpay_signature: response.razorpay_signature,
                plan: planKey,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) throw new Error(verifyData.detail || "Verification failed");
            await loadBillingStatus();
            setScreen("dashboard");
          } catch (err: any) {
            setSubscribeError(err.message || "Payment verification failed.");
          }
        },
        modal: {
          ondismiss: () => {
            setSubscribeLoading(null);
          },
        },
      });

      rzp.on("payment.failed", () => {
        setSubscribeError("Payment failed. Please try again.");
        setSubscribeLoading(null);
      });

      rzp.open();
      setSubscribeLoading(null);
    } catch (err: any) {
      setSubscribeError(err.message || "Something went wrong.");
      setSubscribeLoading(null);
    }
  };

  const isReady =
    activeTab === "text" ? textInput.trim().length > 20 : selectedFile !== null;

  const delay = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));

  const handleFileSelect = (file: File) => {
    if (file.type === "application/pdf") {
      setSelectedFile(file);
    } else {
      alert("Please upload a PDF file only.");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  const updateStep = (index: number, status: ProgressStep["status"]) => {
    setSteps((prev) =>
      prev.map((step, i) => (i === index ? { ...step, status } : step))
    );
  };

  const handleDownload = () => {
    if (!videoUrl) return;
    const link = document.createElement("a");
    link.href = videoUrl;
    link.download = "vidora-video.mp4";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleGenerate = async () => {
    if (!isReady) return;
    if (!token) {
      requireLogin();
      return;
    }
    setIsGenerating(true);
    setError(null);
    setVideoUrl(null);
    setVideoDuration(null);
    setVideoSize(null);
    setGeneratingDuration(null);
    setSteps(INITIAL_STEPS);

    try {
      const formData = new FormData();
      if (activeTab === "text") {
        formData.append("raw_text", textInput);
      } else if (selectedFile) {
        formData.append("file", selectedFile);
      }
      if (billingStatus?.has_audio) {
        formData.append("language", selectedLanguage);
        formData.append("voice", selectedVoice);
      }
      formData.append("duration_minutes", String(selectedDuration));

      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = "Bearer " + token;

      let startData;
      try {
        const startRes = await fetch(API + "/start-render", {
          method: "POST",
          headers,
          body: formData,
        });
        startData = await startRes.json();
      } catch {
        throw new Error("Cannot reach backend. Make sure FastAPI is running.");
      }

      if (startData.error) {
        if (startData.error.toLowerCase().includes("log in")) {
          logout();
          throw new Error("Your session expired. Please log in again to continue.");
        }
        throw new Error(startData.error);
      }

      setGeneratingDuration(startData.duration_minutes ?? selectedDuration);
      updateStep(0, "done");
      updateStep(1, "active");

      const jobId = startData.job_id;
      setCurrentJobId(jobId);
      const stepIndexFromBackend = (stepName: string): number => {
        if (stepName.includes("Finalizing")) return 4;
        if (stepName.includes("Rendering")) return 3;
        if (stepName.includes("voiceover")) return 2;
        if (stepName.includes("Writing")) return 1;
        return 0;
      };

      while (true) {
        await delay(5000);
        const statusRes = await fetch(API + "/job-status/" + jobId);
        const statusData = await statusRes.json();

        if (statusData.error === "Job not found") {
          throw new Error("Job not found. Please try again.");
        }

        const stepName = statusData.step || "";
        const currentIdx = stepIndexFromBackend(stepName);
        setSteps((prev) =>
          prev.map((step, i) => {
            if (i < currentIdx) return { ...step, status: "done" };
            if (i === currentIdx) return { ...step, status: "active" };
            return step;
          })
        );

        if (statusData.status === "done") {
          updateStep(3, "done");
          updateStep(4, "active");
          await delay(500);
          updateStep(4, "done");

          const finalVideoUrl = statusData.video_url;
          const finalDuration = statusData.total_duration_seconds;

          setVideoUrl(finalVideoUrl);
          setVideoDuration(finalDuration);
          setIsGenerating(false);

          loadBillingStatus();

          try {
            const headRes = await fetch(finalVideoUrl, { method: "HEAD" });
            const sizeBytes = headRes.headers.get("content-length");
            if (sizeBytes) {
              const sizeMB = (parseInt(sizeBytes) / (1024 * 1024)).toFixed(1);
              setVideoSize(sizeMB + " MB");
            }
          } catch {
            setVideoSize(null);
          }

          return;
        }

        if (statusData.status === "error") {
          throw new Error(statusData.error || "Render failed.");
        }
      }
    } catch (err: any) {
      setSteps((prev) =>
        prev.map((step) =>
          step.status === "active" ? { ...step, status: "error" } : step
        )
      );
      setError(err.message || "Something went wrong. Please try again.");
    }
  };

  const handleReset = () => {
    setCurrentJobId(null);
    setVideoUrl(null);
    setError(null);
    setSteps(INITIAL_STEPS);
    setTextInput("");
    setSelectedFile(null);
    setIsGenerating(false);
    setVideoSize(null);
    setVideoDuration(null);
    setGeneratingDuration(null);
  };

  const renderGeneratorWorkspace = () => (
    <div className="hero-workspace" style={{ marginTop: 0 }}>
      <div className="main-card" style={{ marginTop: 0 }}>
        <div className="tabs">
          <button
            className={"tab " + (activeTab === "text" ? "active" : "")}
            onClick={() => setActiveTab("text")}
          >
            Type Topic or Paste Notes
          </button>
          <button
            className={"tab " + (activeTab === "pdf" ? "active" : "")}
            onClick={() => setActiveTab("pdf")}
          >
            Upload PDF
          </button>
        </div>

        {activeTab === "text" && (
          <div>
            <label className="input-label">Your Topic or Notes</label>
            <textarea
              className="text-input"
              placeholder="e.g. Explain how the human brain works..."
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
            />
            <div style={{ fontSize: 12, color: "#334155", marginTop: 8, textAlign: "right" }}>
              {textInput.length} characters
            </div>
          </div>
        )}

        {activeTab === "pdf" && (
          <div>
            <label className="input-label">Upload PDF</label>
            <div
              className={"upload-zone " + (isDragOver ? "dragover" : "")}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={handleDrop}
            >
              <div className="upload-icon">PDF</div>
              <div className="upload-text">Drop your PDF here or click to browse</div>
              <div className="upload-subtext">Research papers, textbook chapters, notes</div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                style={{ display: "none" }}
                onChange={(e) => { const file = e.target.files?.[0]; if (file) handleFileSelect(file); }}
              />
            </div>
            {selectedFile && (
              <div className="file-selected">
                <span className="file-name">{selectedFile.name}</span>
                <span style={{ fontSize: 12, color: "#475569" }}>
                  {(selectedFile.size / 1024).toFixed(0)} KB
                </span>
                <button className="file-remove" onClick={() => setSelectedFile(null)}>X</button>
              </div>
            )}
          </div>
        )}

        {user && billingStatus && (
          billingStatus.has_audio ? (
            <>
              <div style={{ marginTop: 20, marginBottom: 4 }}>
                <label className="input-label">Narration Language</label>
                <select
                  className="auth-input"
                  value={selectedLanguage}
                  onChange={(e) => handleLanguageChange(e.target.value)}
                  style={{ marginTop: 8 }}
                >
                  {billingStatus.languages.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang.charAt(0).toUpperCase() + lang.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginTop: 16, marginBottom: 4 }}>
                <label className="input-label">Narrator Voice</label>
                <select
                  className="auth-input"
                  value={selectedVoice}
                  onChange={(e) => setSelectedVoice(e.target.value)}
                  style={{ marginTop: 8 }}
                >
                  {(billingStatus.voices_by_language[selectedLanguage] || []).map((v) => (
                    <option key={v} value={v}>
                      {VOICE_LABELS[v] || v}
                    </option>
                  ))}
                </select>
              </div>
            </>
          ) : (
            <div style={{ fontSize: 13, color: "#64748b", marginTop: 20, fontFamily: "sans-serif" }}>
              Your Free plan generates silent videos with no narration.{" "}
              <span className="auth-link" onClick={() => setScreen("pricing")}>
                Upgrade for voice narration
              </span>
            </div>
          )
        )}

        {user && billingStatus && billingStatus.durations.length > 0 && (
          <div style={{ marginTop: 16, marginBottom: 4 }}>
            <label className="input-label">Video Length</label>
            <select
              className="auth-input"
              value={selectedDuration}
              onChange={(e) => setSelectedDuration(Number(e.target.value))}
              style={{ marginTop: 8 }}
            >
              {billingStatus.durations.map((mins) => (
                <option key={mins} value={mins}>
                  {mins} minute{mins !== 1 ? "s" : ""}
                </option>
              ))}
            </select>
          </div>
        )}

        <button
          className="generate-btn"
          onClick={handleGenerate}
          disabled={!isReady}
          style={{ marginTop: 20 }}
        >
          Generate Video
        </button>
      </div>

      <div className="preview-panel">
        <div className="preview-panel-label">What you'll get</div>
        <div className="scene-card">
          <div className="scene-icon">🎯</div>
          <div className="scene-text">
            <div className="scene-title">Scene 1 · Introduction</div>
            <div className="scene-sub">AI-written narration</div>
          </div>
        </div>
        <div className="scene-card offset">
          <div className="scene-icon">📊</div>
          <div className="scene-text">
            <div className="scene-title">Scene 2 · Key Concept</div>
            <div className="scene-sub">Animated visuals</div>
          </div>
        </div>
        <div className="scene-card offset2">
          <div className="scene-icon">✅</div>
          <div className="scene-text">
            <div className="scene-title">Scene 3 · Summary</div>
            <div className="scene-sub">Voiceover + captions</div>
          </div>
        </div>
      </div>
    </div>
  );

  const Navbar = () => {
    const isPureHome = screen === "home" && !videoUrl && !isGenerating;

    return (
      <nav className="navbar">
        <div
          className="logo"
          onClick={() => setScreen("home")}
          style={{ cursor: "pointer" }}
        >
          <div className="logo-icon">V</div>
          <span className="logo-text">Vidora</span>
        </div>

        <div className="nav-center">
          <span className="nav-link" onClick={() => scrollToSection("features")}>Features</span>
          <span className="nav-link" onClick={() => setScreen("pricing")}>Pricing</span>
          <span className="nav-link" onClick={() => scrollToSection("how-it-works")}>How It Works</span>
          <span className="nav-link" onClick={() => scrollToSection("articles")}>Articles</span>
        </div>

        <div className="nav-right">
          {!isPureHome && (
            <button
              className="nav-btn outline"
              onClick={() => setScreen("home")}
              style={{ marginRight: 10 }}
            >
              Home
            </button>
          )}
          {user ? (
            <div className="nav-user">
              {billingStatus && (
                <span className="plan-badge">{PLAN_DISPLAY[billingStatus.plan]?.name || billingStatus.plan}</span>
              )}
              <span className="nav-username">Hi, {user.name.split(" ")[0]}</span>
              <button
                className="nav-btn outline"
                onClick={() => {
                  setScreen("dashboard");
                  loadMyVideos();
                  loadBillingStatus();
                }}
              >
                My Videos
              </button>
              <button className="nav-btn outline" onClick={logout}>
                Logout
              </button>
            </div>
          ) : (
            <div className="nav-auth">
              <button
                className="nav-btn outline"
                onClick={() => setScreen("login")}
              >
                Login
              </button>
              <button
                className="nav-btn"
                onClick={() => setScreen("signup")}
              >
                Sign Up Free
              </button>
            </div>
          )}
        </div>
      </nav>
    );
  };

  if (screen === "privacy" || screen === "terms") {
    return (
      <div className="app">
        <Navbar />
        <LegalPage
          kind={screen}
          onBack={() => {
            window.history.replaceState(null, "", window.location.pathname);
            setScreen("home");
          }}
        />
        <footer className="footer">2026 Vidora - Learn Visually</footer>
      </div>
    );
  }

  if (screen === "article" && selectedArticle) {
    return (
      <div className="app">
        <Navbar />
        <article className="article-page">
          <button className="nav-btn outline" onClick={() => setScreen("home")}>
            ← Back
          </button>
          <img
            src={selectedArticle.image}
            alt={selectedArticle.title}
            className="article-hero-img"
          />
          <div className="article-meta">{selectedArticle.readTime}</div>
          <h1 className="article-title">{selectedArticle.title}</h1>
          {selectedArticle.content.map((para, i) => (
            <p key={i} className="article-text">{para}</p>
          ))}
          <button
            className="nav-btn"
            style={{ marginTop: 24, padding: "14px 32px", fontSize: 16 }}
            onClick={() => (user ? setScreen("home") : requireLogin())}
          >
            Create your own video →
          </button>
        </article>
        <footer className="footer">2026 Vidora - Learn Visually</footer>
      </div>
    );
  }

  if (screen === "pricing") {
    return (
      <div className="app">
        <Navbar />
        <div className="pricing-screen">
          <h2 className="pricing-title">Choose Your Plan</h2>
          <p className="pricing-subtitle">
            {billingStatus
              ? `You're currently on the ${PLAN_DISPLAY[billingStatus.plan]?.name || billingStatus.plan} plan (${billingStatus.videos_used}/${billingStatus.videos_limit} videos used this month)`
              : "Pick a plan that fits how often you create videos"}
          </p>

          {subscribeError && <div className="auth-error" style={{ maxWidth: 500, margin: "0 auto 24px" }}>{subscribeError}</div>}

          <div className="pricing-grid">
            {(["free", "basic", "premium"] as const).map((planKey) => {
              const plan = PLAN_DISPLAY[planKey];
              const isCurrent = billingStatus?.plan === planKey;
              return (
                <div
                  key={planKey}
                  className={"pricing-card " + (planKey === "premium" ? "pricing-card-featured" : "")}
                >
                  {planKey === "premium" && <div className="pricing-badge">Most Popular</div>}
                  <div className="pricing-card-name">{plan.name}</div>
                  <div className="pricing-card-price">
                    {plan.price}
                    <span className="pricing-card-period">/month</span>
                  </div>
                  <ul className="pricing-card-features">
                    {plan.features.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                  {planKey === "free" ? (
                    <button className="nav-btn outline" style={{ width: "100%" }} disabled>
                      {isCurrent ? "Current Plan" : "Default Plan"}
                    </button>
                  ) : (
                    <button
                      className="generate-btn"
                      style={{ marginTop: 0 }}
                      disabled={isCurrent || subscribeLoading === planKey}
                      onClick={() => handleSubscribe(planKey)}
                    >
                      {isCurrent
                        ? "Current Plan"
                        : subscribeLoading === planKey
                        ? "Opening checkout..."
                        : "Subscribe"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <footer className="footer">2026 Vidora - Learn Visually</footer>
      </div>
    );
  }

  if (screen === "login") {
    return (
      <div className="app">
        <Navbar />
        <div className="auth-screen">
          <div className="auth-card">
            <h2 className="auth-title">Welcome Back</h2>
            <p className="auth-subtitle">Login to your Vidora account</p>
            {authNotice && <div className="auth-notice">{authNotice}</div>}

            <div className="auth-field">
              <label className="input-label">Name</label>
              <input
                className="auth-input"
                type="text"
                placeholder="Your full name"
                value={loginName}
                onChange={(e) => setLoginName(e.target.value)}
              />
            </div>

            <div className="auth-field">
              <label className="input-label">Email</label>
              <input
                className="auth-input"
                type="email"
                placeholder="you@example.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
            </div>

            <div className="auth-field">
              <label className="input-label">Password</label>
              <input
                className="auth-input"
                type={showPassword ? "text" : "password"}
                placeholder="Your password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              />
            </div>

            <label className="show-pass">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(e) => setShowPassword(e.target.checked)}
              />
              Show password
            </label>

            {loginError && <div className="auth-error">{loginError}</div>}

            <button
              className="generate-btn"
              onClick={handleLogin}
              disabled={loginLoading || !loginName || !loginEmail || !loginPassword}
            >
              {loginLoading ? "Logging in..." : "Login"}
            </button>

            <p className="auth-switch">
              Don't have an account?{" "}
              <span
                className="auth-link"
                onClick={() => setScreen("signup")}
              >
                Sign up free
              </span>
            </p>
          </div>
        </div>
        <footer className="footer">2026 Vidora - Learn Visually</footer>
      </div>
    );
  }

  if (screen === "signup") {
    return (
      <div className="app">
        <Navbar />
        <div className="auth-screen">
          <div className="auth-card">
            {signupStep === "form" ? (
              <>
                <h2 className="auth-title">Create Account</h2>
                <p className="auth-subtitle">
                  Start generating educational videos for free
                </p>
                {authNotice && <div className="auth-notice">{authNotice}</div>}

                <div className="auth-field">
                  <label className="input-label">Full Name</label>
                  <input
                    className="auth-input"
                    type="text"
                    placeholder="Your full name"
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                  />
                </div>

                <div className="auth-field">
                  <label className="input-label">Email</label>
                  <input
                    className="auth-input"
                    type="email"
                    placeholder="you@example.com"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                  />
                </div>

                <div className="auth-field">
                  <label className="input-label">New Password</label>
                  <input
                    className="auth-input"
                    type={showPassword ? "text" : "password"}
                    placeholder="At least 6 characters"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                  />
                </div>

                <div className="auth-field">
                  <label className="input-label">Confirm Password</label>
                  <input
                    className="auth-input"
                    type={showPassword ? "text" : "password"}
                    placeholder="Re-enter your password"
                    value={signupConfirm}
                    onChange={(e) => setSignupConfirm(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === "Enter" &&
                      signupName &&
                      signupEmail &&
                      signupPassword &&
                      signupConfirm &&
                      handleSendOtp()
                    }
                  />
                </div>

                <label className="show-pass">
                  <input
                    type="checkbox"
                    checked={showPassword}
                    onChange={(e) => setShowPassword(e.target.checked)}
                  />
                  Show password
                </label>

                {signupError && (
                  <div className="auth-error">
                    {signupError}
                    {signupError.toLowerCase().includes("already registered") && (
                      <>
                        {" "}
                        <span
                          className="auth-link"
                          onClick={() => {
                            setLoginEmail(signupEmail);
                            setLoginError(null);
                            setScreen("login");
                          }}
                        >
                          Go to login
                        </span>
                      </>
                    )}
                  </div>
                )}

                <button
                  className="generate-btn"
                  onClick={handleSendOtp}
                  disabled={
                    signupLoading ||
                    !signupName ||
                    !signupEmail ||
                    !signupPassword ||
                    !signupConfirm
                  }
                >
                  {signupLoading ? "Sending code..." : "Send Verification Code"}
                </button>

                <p className="auth-legal">
                  By creating an account you agree to our{" "}
                  <span className="auth-link" onClick={() => openLegal("terms")}>Terms of Service</span> and{" "}
                  <span className="auth-link" onClick={() => openLegal("privacy")}>Privacy Policy</span>.
                </p>

                <p className="auth-switch">
                  Already have an account?{" "}
                  <span className="auth-link" onClick={() => setScreen("login")}>
                    Login
                  </span>
                </p>
              </>
            ) : (
              <>
                <h2 className="auth-title">Verify Your Email</h2>
                <p className="auth-subtitle">
                  We sent a 6-digit code to <strong>{signupEmail}</strong>.
                </p>
                <p className="auth-small">
                  Didn't receive it? Please check your spam or junk folder. It can take a minute to arrive.
                </p>

                <div className="auth-field">
                  <label className="input-label">Verification Code</label>
                  <input
                    className="auth-input otp-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="000000"
                    value={signupOtp}
                    onChange={(e) => setSignupOtp(e.target.value.replace(/\D/g, ""))}
                    onKeyDown={(e) =>
                      e.key === "Enter" && signupOtp.length === 6 && handleVerifyOtp()
                    }
                  />
                </div>

                {signupInfo && <div className="auth-notice">{signupInfo}</div>}
                {signupError && <div className="auth-error">{signupError}</div>}

                <button
                  className="generate-btn"
                  onClick={handleVerifyOtp}
                  disabled={signupLoading || signupOtp.length !== 6}
                >
                  {signupLoading ? "Verifying..." : "Verify & Create Account"}
                </button>

                <p className="auth-switch">
                  {resendCooldown > 0 ? (
                    <>Resend code in {resendCooldown}s</>
                  ) : (
                    <span className="auth-link" onClick={handleResendOtp}>
                      Resend code
                    </span>
                  )}
                  {" · "}
                  <span className="auth-link" onClick={handleChangeEmail}>
                    Change email
                  </span>
                </p>
              </>
            )}
          </div>
        </div>
        <footer className="footer">2026 Vidora - Learn Visually</footer>
      </div>
    );
  }

  if (screen === "dashboard") {
    return (
      <div className="app">
        <Navbar />
        <div className="dashboard-screen">
          <div className="profile-card">
            <div className="profile-avatar">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="profile-info">
              <div className="profile-name">{user?.name}</div>
              <div className="profile-email">{user?.email}</div>
              <div className="profile-stats">
                {myVideos.length} video{myVideos.length !== 1 ? "s" : ""}{" "}
                generated
              </div>
              {billingStatus && (
                <div className="profile-plan-row">
                  <span className="plan-badge">
                    {PLAN_DISPLAY[billingStatus.plan]?.name || billingStatus.plan} plan
                  </span>
                  <span className="profile-plan-usage">
                    {billingStatus.videos_used}/{billingStatus.videos_limit} videos this month
                  </span>
                  <span
                    className="auth-link"
                    style={{ fontSize: 13 }}
                    onClick={() => setScreen("pricing")}
                  >
                    {billingStatus.plan === "premium" ? "Manage plan" : "Upgrade"}
                  </span>
                </div>
              )}
            </div>
            <button
              className="nav-btn"
              onClick={() => setScreen("home")}
            >
              Generate New Video
            </button>
          </div>

          <div className="dashboard-header">
            <h2 className="dashboard-title">My Videos</h2>
          </div>

          {videosLoading ? (
            <div className="dashboard-loading">Loading your videos...</div>
          ) : myVideos.length === 0 ? (
            <div className="dashboard-empty">
              <div className="empty-icon">🎬</div>
              <div className="empty-title">No videos yet</div>
              <div className="empty-desc">
                Generate your first video to see it here
              </div>
              <button
                className="generate-btn"
                style={{ marginTop: 24, width: "auto", padding: "14px 32px" }}
                onClick={() => setScreen("home")}
              >
                Generate Your First Video
              </button>
            </div>
          ) : (
            <div className="videos-grid">
              {myVideos.map((video) => (
                <div key={video.id} className="video-card">
                  <div className="video-card-icon">🎬</div>
                  <div className="video-card-topic">{video.topic}</div>
                  <div className="video-card-meta">
                    <span>
                      {Math.floor(video.duration_seconds / 60)}m{" "}
                      {video.duration_seconds % 60}s
                    </span>
                    <span>{video.scene_count} scenes</span>
                  </div>
                  <div className="video-card-date">
                    {new Date(video.created_at).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </div>
                  <button
                    className="nav-btn"
                    style={{ width: "100%", marginTop: 12 }}
                    onClick={() => {
                      setCurrentJobId(null);
                      setVideoUrl(video.video_url);
                      setScreen("home");
                    }}
                  >
                    Watch Video
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        <footer className="footer">2026 Vidora - Learn Visually</footer>
      </div>
    );
  }

  if (screen === "editor" && currentJobId && token) {
    return (
      <div className="app">
        <Navbar />
        <VideoEditor
          api={API}
          token={token}
          jobId={currentJobId}
          onCancel={() => setScreen("home")}
          onUpgrade={() => setScreen("pricing")}
          onSaved={(newJobId, url, seconds) => {
            setCurrentJobId(newJobId);
            setVideoUrl(url);
            setVideoDuration(seconds);
            setVideoSize(null);
            setScreen("home");
          }}
        />
        <footer className="footer">2026 Vidora - Learn Visually</footer>
      </div>
    );
  }

  if (videoUrl) {
    const mins = videoDuration ? Math.floor(videoDuration / 60) : 0;
    const secs = videoDuration ? Math.round(videoDuration % 60) : 0;

    return (
      <div className="app">
        <Navbar />
        <div className="result-screen">
          <div className="result-card">
            <div className="result-badge">Video Ready!</div>
            <h2 className="result-title">Your Educational Video is Ready</h2>
            <p className="result-subtitle">
              {videoDuration
                ? mins + "m " + secs + "s of narrated, animated content"
                : "Your video has been generated successfully"}
            </p>

            <div className="video-player-wrap">
              <video
                controls
                autoPlay
                className="video-player"
                src={videoUrl}
              >
                Your browser does not support the video tag.
              </video>
            </div>

            <div className="video-meta">
              {videoDuration && (
                <span className="meta-pill">{mins + "m " + secs + "s"}</span>
              )}
              {videoSize && <span className="meta-pill">{videoSize}</span>}
              <span className="meta-pill">MP4 - 1280x720</span>
            </div>

            <div className="result-actions">
              <button className="download-btn" onClick={handleDownload}>
                Download MP4
              </button>
              {currentJobId && (
                <button className="reset-btn" onClick={() => setScreen("editor")}>
                  Edit Video
                </button>
              )}
              <button className="reset-btn" onClick={handleReset}>
                Generate Another Video
              </button>
            </div>

            <p className="result-note">
              Download your video now to keep a copy.
            </p>
          </div>
        </div>
        <footer className="footer">2026 Vidora - Learn Visually</footer>
      </div>
    );
  }

  if (isGenerating) {
    const doneCount = steps.filter((s) => s.status === "done").length;
    const progressPercent = (doneCount / steps.length) * 100;

    return (
      <div className="app">
        <Navbar />
        <div className="loading-screen">
          <div className="loading-card">
            <div className="loading-spinner">
              <div className="spinner-ring" />
            </div>
            <h2 className="loading-title">Creating Your Video</h2>
            {generatingDuration !== null && (
              <p style={{ color: "#818cf8", fontWeight: 700, fontSize: 14, marginBottom: 4 }}>
                Target length: {generatingDuration} minute{generatingDuration !== 1 ? "s" : ""}
              </p>
            )}
            <p className="loading-subtitle">
              This takes a few minutes for shorter videos, longer for extended
              durations. Please keep this tab open.
            </p>
            <div className="progress-bar-wrap">
              <div
                className="progress-bar-fill"
                style={{ width: progressPercent + "%" }}
              />
            </div>
            <div className="progress-percent">
              {Math.round(progressPercent)}% complete
            </div>
            <div className="steps-list">
              {steps.map((step) => (
                <div key={step.id} className={"step-item " + step.status}>
                  <div className="step-icon">
                    {step.status === "done" && <span>done</span>}
                    {step.status === "active" && (
                      <span className="pulse-dot" />
                    )}
                    {step.status === "waiting" && (
                      <span className="waiting-dot" />
                    )}
                    {step.status === "error" && <span>error</span>}
                  </div>
                  <div className="step-label">{step.label}</div>
                  {step.status === "active" && (
                    <div className="step-status-text">In progress...</div>
                  )}
                  {step.status === "done" && (
                    <div className="step-status-text done">Done</div>
                  )}
                </div>
              ))}
            </div>
            {error && (
              <div className="error-box">
                <div className="error-title">Something went wrong</div>
                <div className="error-msg">{error}</div>
                {error.toLowerCase().includes("limit") && (
                  <button
                    className="nav-btn"
                    style={{ marginRight: 10 }}
                    onClick={() => setScreen("pricing")}
                  >
                    View Plans
                  </button>
                )}
                <button className="reset-btn" onClick={handleReset}>
                  Try Again
                </button>
              </div>
            )}
          </div>
        </div>
        <footer className="footer">2026 Vidora - Learn Visually</footer>
      </div>
    );
  }

  return (
    <div className="app">
      <Navbar />
      <section className="hero">
        <div className="hero-badge">Powered by AI</div>
        <h1 className="hero-title">
          Turn any topic into an
          <br />
          <span>amazing learning video</span>
        </h1>
        <p className="hero-subtitle">
          Vidora is your all-in-one AI workspace — built to think, plan, and
          collaborate alongside your team.
        </p>

        {!user && (
          <div className="hero-cta">
            <button
              className="nav-btn"
              style={{ padding: "14px 32px", fontSize: 16 }}
              onClick={requireLogin}
            >
              Get Started Here →
            </button>
          </div>
        )}

        {user && <div style={{ marginTop: 32 }}>{renderGeneratorWorkspace()}</div>}
      </section>

      {!user && (
        <>
          <section className="feature-row" id="how-it-works">
            <div className="feature-text">
              <div className="feature-eyebrow">STEP 1 · INTAKE</div>
              <h2 className="feature-title">We start by reading your content</h2>
              <p className="feature-desc">
                Paste a topic, drop in your notes, or upload a PDF. Vidora
                scans and understands the material before writing a single
                word of script.
              </p>
            </div>
            <div className="feature-visual">
              <img src="/step1-reading.jpg" alt="Reading your content" className="feature-img" />
            </div>
          </section>

          <section className="feature-row reverse">
            <div className="feature-text">
              <div className="feature-eyebrow">STEP 2 · SCRIPT</div>
              <h2 className="feature-title">AI writes your script</h2>
              <p className="feature-desc">
                Our model breaks your topic into clear scenes and writes
                natural, easy-to-follow narration — tuned for teaching, not
                just summarizing.
              </p>
            </div>
            <div className="feature-visual">
              <img src="/step2-script.jpg" alt="AI writing your script" className="feature-img" />
            </div>
          </section>

          <section className="feature-row">
            <div className="feature-text">
              <div className="feature-eyebrow">STEP 3 · VOICEOVER</div>
              <h2 className="feature-title">A natural voice narrates it</h2>
              <p className="feature-desc">
                Pick a voice and language, and Vidora generates studio-quality
                narration synced to every scene.
              </p>
            </div>
            <div className="feature-visual">
              <img src="/step3-voiceover.jpg" alt="Generating voiceover" className="feature-img" />
            </div>
          </section>

          <section className="feature-row reverse">
            <div className="feature-text">
              <div className="feature-eyebrow">STEP 4 · RENDERING</div>
              <h2 className="feature-title">Scenes come to life</h2>
              <p className="feature-desc">
                Animated visuals, captions, and transitions are rendered
                automatically to match your script, scene by scene.
              </p>
            </div>
            <div className="feature-visual">
              <img src="/step4-rendering.jpg" alt="Rendering video" className="feature-img" />
            </div>
          </section>

          <section className="feature-row">
            <div className="feature-text">
              <div className="feature-eyebrow">STEP 5 · FINALIZING</div>
              <h2 className="feature-title">Everything gets polished</h2>
              <p className="feature-desc">
                Audio, visuals, and captions are synced and finalized into
                one smooth, ready-to-watch video.
              </p>
            </div>
            <div className="feature-visual">
              <img src="/step5-finalizing.jpg" alt="Finalizing video" className="feature-img" />
            </div>
          </section>

          <section className="feature-row reverse">
            <div className="feature-text">
              <div className="feature-eyebrow">STEP 6 · DOWNLOAD</div>
              <h2 className="feature-title">Download and use it anywhere</h2>
              <p className="feature-desc">
                Get your finished MP4 in seconds — ready to upload to
                YouTube, share with students, or post anywhere.
              </p>
            </div>
            <div className="feature-visual">
              <img src="/step6-download.jpg" alt="Download your video" className="feature-img" />
            </div>
          </section>

          <section className="feature-row" id="features">
            <div className="feature-text">
              <div className="feature-eyebrow">TRANSLATE</div>
              <h2 className="feature-title">Narrate in any language, any voice</h2>
              <p className="feature-desc">
                Generate the same video in multiple languages, with a voice
                that fits — male, female, or child-style narration.
              </p>
              <div className="voice-chips">
                <span className="voice-chip">Male</span>
                <span className="voice-chip">Female</span>
                <span className="voice-chip">Child</span>
                <span className="voice-chip">Hindi</span>
                <span className="voice-chip">English</span>
                <span className="voice-chip">+more</span>
              </div>
            </div>
            <div className="feature-visual">
              <img src="/step7-translate.jpg" alt="Translate to any language" className="feature-img" />
            </div>
          </section>

          <section className="feature-row reverse">
            <div className="feature-text">
              <div className="feature-eyebrow">MEASURE</div>
              <h2 className="feature-title">See how your videos perform</h2>
              <p className="feature-desc">
                Track how many videos you've generated and keep an eye on
                your plan usage, right from your dashboard.
              </p>
            </div>
            <div className="feature-visual">
              <img src="/step8-measure.jpg" alt="Measure video performance" className="feature-img" />
            </div>
          </section>

          <section className="generator-cta-section" ref={generatorSectionRef}>
            <div className="hero-badge" style={{ margin: "0 auto 20px" }}>Powered by AI</div>
            <h2 className="feature-title" style={{ textAlign: "center", fontSize: 32 }}>
              Try our free AI video generator
            </h2>
            <p className="feature-desc" style={{ textAlign: "center", maxWidth: 500, margin: "0 auto 36px" }}>
              See Vidora turn a topic into a narrated video — right here, right now.
            </p>

            <div className="demo-cta-row">
              <button
                className="nav-btn"
                style={{ padding: "16px 36px", fontSize: 16 }}
                onClick={requireLogin}
              >
                Create Free Video →
              </button>
              <div className="demo-video-box" onClick={() => setPlayDemo(true)}>
                {playDemo ? (
                  <video
                    className="demo-video-player"
                    src="/demo-video.mp4"
                    controls
                    autoPlay
                    onClick={(e) => e.stopPropagation()}
                  />
                ) : (
                  <>
                    <div className="demo-video-play">▶</div>
                    <div className="demo-video-label">Watch a 30s demo</div>
                  </>
                )}
              </div>
            </div>
          </section>
        </>
      )}

      <section className="articles-section" id="articles">
        <h2 className="feature-title" style={{ textAlign: "center" }}>
          Learn & Get Inspired
        </h2>
        <p className="feature-desc" style={{ textAlign: "center", margin: "0 auto 40px" }}>
          Guides and tips for creating better videos.
        </p>
        <div className="articles-grid">
          {ARTICLES.map((article) => (
            <div
              key={article.id}
              className="article-card"
              onClick={() => openArticle(article)}
            >
              <img src={article.image} alt={article.title} className="article-card-img" />
              <div className="article-card-body">
                <div className="article-meta">{article.readTime}</div>
                <h3 className="article-card-title">{article.title}</h3>
                <p className="article-card-summary">{article.summary}</p>
                <span className="auth-link">Read more →</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="site-footer">
        <div className="site-footer-inner">
          <div className="footer-brand">
            <div className="logo">
              <div className="logo-icon">V</div>
              <span className="logo-text">Vidora</span>
            </div>
            <p className="footer-tagline">
              Turn any topic, notes or PDF into a narrated, animated learning
              video in minutes.
            </p>
            <button
              className="nav-btn"
              style={{ padding: "12px 24px", fontSize: 14 }}
              onClick={() => (user ? setScreen("dashboard") : requireLogin())}
            >
              {user ? "Go to my videos →" : "Get Started Free →"}
            </button>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Vidora Tools</h4>
            <div className="footer-label">VIDEO TOOLS</div>
            <span className="footer-link" onClick={() => (user ? setScreen("home") : requireLogin())}>Text to Video</span>
            <span className="footer-link" onClick={() => (user ? setScreen("home") : requireLogin())}>PDF to Video</span>
            <span className="footer-link" onClick={() => (user ? setScreen("home") : requireLogin())}>Educational Video Maker</span>
            <span className="footer-link" onClick={() => (user ? setScreen("home") : requireLogin())}>Faceless YouTube Videos</span>
            <div className="footer-label">PLANS</div>
            <span className="footer-link" onClick={() => setScreen("pricing")}>Free</span>
            <span className="footer-link" onClick={() => setScreen("pricing")}>Basic</span>
            <span className="footer-link" onClick={() => setScreen("pricing")}>Premium</span>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Voice & Language</h4>
            <div className="footer-label">LANGUAGES</div>
            <span className="footer-link" onClick={() => setScreen("pricing")}>English</span>
            <span className="footer-link" onClick={() => setScreen("pricing")}>Hindi</span>
            <span className="footer-link" onClick={() => setScreen("pricing")}>Tamil</span>
            <span className="footer-link" onClick={() => setScreen("pricing")}>Telugu</span>
            <span className="footer-link" onClick={() => setScreen("pricing")}>Spanish, French, German</span>
            <span className="footer-link" onClick={() => setScreen("pricing")}>Japanese</span>
            <div className="footer-label">NARRATION</div>
            <span className="footer-link" onClick={() => setScreen("pricing")}>Male & Female Voices</span>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Resources</h4>
            <div className="footer-label">LEARN</div>
            <span className="footer-link" onClick={() => scrollToSection("how-it-works")}>How It Works</span>
            <span className="footer-link" onClick={() => scrollToSection("features")}>Features</span>
            <span className="footer-link" onClick={() => scrollToSection("articles")}>All Articles</span>
            {ARTICLES.map((article) => (
              <span
                key={article.id}
                className="footer-link"
                onClick={() => openArticle(article)}
              >
                {article.title}
              </span>
            ))}
            <div className="footer-label">ACCOUNT</div>
            {user ? (
              <span className="footer-link" onClick={() => { setScreen("dashboard"); loadMyVideos(); }}>My Videos</span>
            ) : (
              <>
                <span className="footer-link" onClick={() => setScreen("login")}>Login</span>
                <span className="footer-link" onClick={() => setScreen("signup")}>Sign Up</span>
              </>
            )}
            <div className="footer-label">LEGAL</div>
            <span className="footer-link" onClick={() => openLegal("privacy")}>Privacy Policy</span>
            <span className="footer-link" onClick={() => openLegal("terms")}>Terms of Service</span>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 Vidora · Learn Visually</span>
          <span>
            <span className="footer-link" style={{ display: "inline" }} onClick={() => openLegal("privacy")}>
              Privacy Policy
            </span>
            {" · "}
            <span className="footer-link" style={{ display: "inline" }} onClick={() => openLegal("terms")}>
              Terms of Service
            </span>
          </span>
          <span>Made with AI for creators and students</span>
        </div>
      </footer>
    </div>
  );
}

export default App;