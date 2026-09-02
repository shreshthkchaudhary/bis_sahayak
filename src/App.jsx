import { useState, useRef, useEffect } from "react";
import { Send, ShieldCheck, AlertTriangle, Loader2, BookOpen } from "lucide-react";

// ---- Sample knowledge base (demo only — 8 topics, not exhaustive) ----
const KB = [
  {
    code: "BIS-CERT-101",
    title: "ISI Mark Product Certification",
    text: "Manufacturers seeking the ISI mark must apply to BIS with the relevant Indian Standard number for their product category, submit factory and quality-control details, and get their product tested at a BIS-recognised laboratory. After a successful factory inspection and test report, BIS grants a licence that must be renewed periodically, and licensees agree to ongoing surveillance audits and market sampling to keep the mark valid."
  },
  {
    code: "IS 1417 / HM Scheme",
    title: "Hallmarking of Gold & Silver Jewellery",
    text: "Jewellers who want to sell hallmarked gold or silver must first register on the BIS Care app or portal and get their outlet listed as a Registered Jeweller. Each piece is then sent to a BIS-recognised Assaying & Hallmarking Centre, which tests the purity and stamps it with the BIS mark, purity grade, and a unique HUID number that lets a buyer verify the piece online."
  },
  {
    code: "CRS-ELEC-2012",
    title: "Compulsory Registration Scheme (Electronics)",
    text: "Notified electronic and IT products such as chargers, power banks, and LED lights cannot be sold in India without registration under the Compulsory Registration Scheme. The manufacturer gets the product tested at a BIS-recognised lab against the applicable safety standard, then applies online for registration; once approved, every unit must carry the Standard Mark along with the registration number before it reaches the market."
  },
  {
    code: "BIS-LAB-REG",
    title: "BIS-Recognised Testing Laboratories",
    text: "Products are tested for certification either at BIS's own laboratories or at outside labs that BIS has formally recognised for a specific scope of tests. A lab's recognition is scope-specific, meaning it is approved only for the particular standards and parameters it was assessed on, so applicants should confirm a lab's recognised scope covers their exact product standard before sending samples."
  },
  {
    code: "IS 4151:2015",
    title: "ISI Mark for Protective Helmets",
    text: "Two-wheeler helmets sold in India must carry the ISI mark under the standard covering protective helmets for motorcycle and scooter riders, which lays down requirements for impact absorption, chin-strap strength, and visor visibility. Manufacturers must hold a valid BIS licence for this standard, and each batch is subject to periodic testing to confirm the shock-absorbing liner and shell continue to meet the safety limits."
  },
  {
    code: "BIS-LIC-RENEW",
    title: "Licence Renewal & Surveillance",
    text: "A BIS product licence is granted for a fixed period, and the licensee must apply for renewal before it lapses, along with the prescribed fee and any updated test reports. Even during the valid period, BIS officers can conduct surprise factory visits and pick market samples for independent testing, and repeated non-conformity can lead to a licence being suspended or cancelled."
  },
  {
    code: "IS 3196",
    title: "LPG Cylinder Manufacturing Standard",
    text: "Cylinders used for storing and transporting liquefied petroleum gas must be manufactured under a BIS licence for the relevant LPG cylinder standard, which specifies the steel grade, wall thickness, valve fitting, and periodic hydrostatic pressure testing needed before a cylinder can be put into service, along with the retesting interval required to keep it in circulation."
  },
  {
    code: "BIS-CAD",
    title: "Consumer Complaints & Grievance Redressal",
    text: "If a hallmarked or ISI-marked product turns out to be substandard, a consumer can file a complaint with BIS through the BIS Care app, the website portal, or the regional office, attaching purchase proof and product details. BIS investigates the complaint, can order the item retested, and takes action against the licensee ranging from a warning to cancellation of the certification if the product fails to meet the standard."
  },
  {
    code: "IS 10500:2012",
    title: "Drinking Water Specifications",
    text: "This standard prescribes the requirements and methods of sampling and testing for drinking water. It sets permissible limits for various physical, chemical, and microbiological parameters to ensure water is safe for human consumption. Bottled or packaged drinking water must conform to these stringent standards and bear the ISI mark."
  },
  {
    code: "IS 9873",
    title: "Safety of Toys",
    text: "To ensure children's safety, toys manufactured or imported into India must comply with the IS 9873 series of standards. These cover physical and mechanical properties, flammability, and the migration of certain toxic elements. Only toys meeting these requirements and carrying the ISI mark can be legally sold in the Indian market."
  },
  {
    code: "IS/ISO 13485",
    title: "Medical Devices Quality Management",
    text: "For medical devices, the IS/ISO 13485 standard outlines the requirements for a comprehensive quality management system. It ensures that manufacturers consistently produce devices that are safe and meet regulatory requirements, covering everything from design and development to production and installation."
  },
  {
    code: "IS 15298",
    title: "Safety Footwear",
    text: "Personal protective equipment like safety footwear is covered under IS 15298. This standard specifies requirements for safety shoes used in industrial environments, including slip resistance, toe protection against impacts, and ergonomic design, ensuring the safety of workers."
  },
  {
    code: "IS 1165:2002",
    title: "Milk Powder",
    text: "Milk powder sold in the market must comply with IS 1165, which specifies the hygiene, manufacturing, and chemical requirements for both whole and skimmed milk powder. It ensures the product is free from adulterants, pathogens, and retains its nutritional value, making it safe for direct consumption."
  }
];

const SAMPLE_QUESTIONS = [
  "LPG cylinder ke liye BIS license chahiye kya?",
  "Registered jeweller kaise bane hallmarking ke liye?",
  "How does a manufacturer get the ISI mark?",
  "Is FSSAI license same as BIS certification?",
  "What is the standard for drinking water?",
  "Are toys required to have an ISI mark?",
  "Which standard applies to medical devices?",
  "What are the requirements for safety shoes?",
  "Is there a BIS standard for milk powder?"
];

const STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "for", "of", "to", "in", "on", "and", "or", "do", "does",
  "i", "my", "me", "need", "needs", "what", "how", "which", "can", "get", "gets",
  "required", "require", "about", "with", "this", "that", "it", "be", "was", "were",
  "should", "would", "could", "have", "has", "had", "if", "not", "no", "yes", "please",
  "tell", "explain", "kya", "hai", "ke", "liye", "kaise", "chahiye", "bane", "same", "as"
]);

function tokenize(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w && w.length > 2 && !STOPWORDS.has(w));
}

function retrieve(query) {
  const qTokens = tokenize(query);
  if (qTokens.length === 0) return [];
  const scored = KB.map((chunk) => {
    const chunkTokens = tokenize(chunk.title + " " + chunk.text + " " + chunk.code);
    let score = 0;
    qTokens.forEach((qt) => {
      chunkTokens.forEach((ct) => {
        if (ct === qt) score += 1;
        else if (ct.includes(qt) || qt.includes(ct)) score += 0.3;
      });
    });
    return { ...chunk, score };
  });
  return scored.filter((c) => c.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
}

const SYSTEM_PROMPT = `You are a careful assistant that answers questions ONLY using the BIS knowledge-base excerpts provided to you. Never invent standard numbers, clauses, fees, or facts beyond what is given. If the excerpts do not actually answer the question, set "grounded" to false and say plainly that it isn't covered.
Respond with STRICT valid JSON only, no markdown fences, no preamble, in exactly this shape:
{"grounded": boolean, "answer": string, "sources": string[]}
"sources" must list only the exact document codes you actually used (e.g. "IS 4151:2015"). Keep "answer" under 120 words, plain conversational tone, safe for a general reader.`;

export default function App() {
  const [messages, setMessages] = useState([
    {
      role: "intro",
      content:
        "Namaste! Ask me about BIS certification, hallmarking, registration schemes, or testing labs — I'll answer only from the sample knowledge base on the left, and always show my source."
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [messages, loading]);

  async function handleSend(rawQuery) {
    const query = rawQuery.trim();
    if (!query || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: query }]);
    setInput("");

    const hits = retrieve(query);

    if (hits.length === 0) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          grounded: false,
          content:
            "This isn't covered in the sample knowledge base. Try asking about hallmarking, drinking water, toy safety, medical devices, LPG cylinders, or testing labs.",
          sources: []
        }
      ]);
      return;
    }

    setLoading(true);
    const context = hits.map((h) => `[${h.code}] ${h.title}\n${h.text}`).join("\n\n---\n\n");

    // MOCK LLM CALL FOR DEMO
    await new Promise(resolve => setTimeout(resolve, 1500));
    let answer = "";

    // Simple logic to generate a contextual response based on the top hit
    if (hits.length > 0) {
      const topHit = hits[0];
      answer = `Based on our guidelines for ${topHit.title}, here is the information: ${topHit.text}`;
    } else {
      answer = "I couldn't find specific details in my knowledge base regarding your query.";
    }

    let parsed = { grounded: true, answer: answer, sources: hits.map((h) => h.code) };

    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        grounded: parsed.grounded !== false,
        content: parsed.answer || "I couldn't generate an answer from the knowledge base just now.",
        sources: parsed.sources && parsed.sources.length ? parsed.sources : hits.map((h) => h.code)
      }
    ]);
    setLoading(false);
  }

  return (
    <div className="bsa-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Spectral:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@500&display=swap');

        .bsa-root {
          --ink: #1E2A38;
          --navy: #1F3B57;
          --navy-deep: #142A3E;
          --paper: #EDE7D6;
          --paper-line: #D9CFAF;
          --brass: #A9782F;
          --brass-light: #C79A4B;
          --crimson: #8C2F39;
          --crimson-bg: #F4E4E1;
          --white: #FBF9F2;
          --font-display: 'Spectral', Georgia, serif;
          --font-body: 'IBM Plex Sans', system-ui, sans-serif;
          --font-mono: 'IBM Plex Mono', monospace;

          font-family: var(--font-body);
          color: var(--ink);
          background: var(--navy-deep);
          padding: 24px 16px;
          min-height: 100%;
          box-sizing: border-box;
        }
        .bsa-shell {
          max-width: 900px;
          margin: 0 auto;
        }
        .bsa-header {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 18px 20px;
          background: var(--navy);
          border-radius: 10px 10px 0 0;
          border-bottom: 3px double var(--brass-light);
        }
        .bsa-seal {
          flex: 0 0 auto;
          width: 44px;
          height: 44px;
        }
        .bsa-title {
          font-family: var(--font-display);
          font-weight: 700;
          font-size: 22px;
          color: var(--white);
          line-height: 1.1;
        }
        .bsa-subtitle {
          font-size: 12px;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: var(--brass-light);
          margin-top: 2px;
        }
        .bsa-main {
          display: grid;
          grid-template-columns: 220px 1fr;
          gap: 0;
          background: var(--paper);
          border-radius: 0 0 10px 10px;
          overflow: hidden;
          height: 610px;
        }

        .bsa-kb {
          display: flex;
          flex-direction: column;
          gap: 6px;
          padding: 14px 10px;
          background: #E4DCC4;
          border-right: 1px dashed var(--paper-line);
          overflow-y: auto;
        }
        .bsa-kb-label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: var(--navy);
          font-weight: 600;
          margin-bottom: 4px;
          padding: 0 4px;
        }
        .bsa-kb-item {
          background: var(--white);
          border: 1px solid var(--paper-line);
          border-radius: 6px;
          padding: 7px 9px;
        }
        .bsa-kb-code {
          font-family: var(--font-mono);
          font-size: 10.5px;
          color: var(--brass);
          font-weight: 500;
          display: block;
        }
        .bsa-kb-title {
          font-size: 11.5px;
          color: var(--ink);
          margin-top: 2px;
          line-height: 1.3;
        }
        .bsa-chat-col {
          display: flex;
          flex-direction: column;
          min-height: 460px;
        }
        .bsa-messages {
          flex: 1;
          overflow-y: auto;
          padding: 18px;
          display: flex;
          flex-direction: column;
          gap: 14px;
          max-height: 480px;
        }
        .bsa-msg-user {
          align-self: flex-end;
          max-width: 78%;
        }
        .bsa-msg-user .bsa-bubble {
          background: var(--navy);
          color: var(--white);
          border-radius: 10px 10px 2px 10px;
        }
        .bsa-msg-assistant, .bsa-msg-intro {
          align-self: flex-start;
          max-width: 82%;
        }
        .bsa-bubble {
          padding: 10px 13px;
          font-size: 14px;
          line-height: 1.5;
        }
        .bsa-msg-assistant .bsa-bubble {
          background: var(--white);
          border: 1px solid var(--paper-line);
          border-radius: 10px 10px 10px 2px;
        }
        .bsa-msg-assistant .bsa-bubble.ungrounded {
          background: var(--crimson-bg);
          border-color: #DDB9B6;
        }
        .bsa-msg-intro .bsa-bubble {
          background: transparent;
          border: 1px dashed var(--paper-line);
          border-radius: 10px;
          color: #566072;
          font-style: italic;
        }
        .bsa-meta {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 5px;
          flex-wrap: wrap;
          padding-left: 2px;
        }
        .bsa-stamp, .bsa-flag {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 10.5px;
          font-weight: 600;
          letter-spacing: 0.03em;
          text-transform: uppercase;
          border-radius: 20px;
          padding: 2px 8px;
          animation: bsa-stampin 260ms ease-out;
        }
        .bsa-stamp {
          color: var(--brass);
          background: #F3E7D0;
          border: 1px solid var(--brass-light);
        }
        .bsa-flag {
          color: var(--crimson);
          background: var(--crimson-bg);
          border: 1px solid #DDB9B6;
        }
        @keyframes bsa-stampin {
          0% { transform: scale(1.5) rotate(-8deg); opacity: 0; }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        .bsa-source-tag {
          font-family: var(--font-mono);
          font-size: 10px;
          color: var(--navy);
          background: #E4DCC4;
          border-radius: 4px;
          padding: 2px 6px;
        }
        .bsa-loading {
          display: flex;
          align-items: center;
          gap: 6px;
          color: #7A7261;
          font-style: italic;
        }
        .bsa-spin { animation: bsa-spin 1s linear infinite; }
        @keyframes bsa-spin { to { transform: rotate(360deg); } }
        .bsa-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          padding: 0 18px 12px;
        }
        .bsa-chip {
          font-family: var(--font-body);
          font-size: 11.5px;
          background: var(--white);
          border: 1px solid var(--paper-line);
          border-radius: 20px;
          padding: 5px 11px;
          cursor: pointer;
          color: var(--navy);
        }
        .bsa-chip:hover { border-color: var(--brass); }
        .bsa-chip:disabled { opacity: 0.5; cursor: default; }
        .bsa-inputbar {
          display: flex;
          gap: 8px;
          padding: 12px 18px 16px;
          border-top: 1px dashed var(--paper-line);
        }
        .bsa-inputbar input {
          flex: 1;
          font-family: var(--font-body);
          font-size: 14px;
          padding: 10px 13px;
          border: 1px solid var(--paper-line);
          border-radius: 8px;
          background: var(--white);
          color: var(--ink);
          outline: none;
        }
        .bsa-inputbar input:focus { border-color: var(--brass); }
        .bsa-inputbar button {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 42px;
          height: 42px;
          border-radius: 8px;
          border: none;
          background: var(--navy);
          color: var(--white);
          cursor: pointer;
        }
        .bsa-inputbar button:disabled { background: #7C8A99; cursor: default; }
        .bsa-disclaimer {
          text-align: center;
          font-size: 10.5px;
          color: #B9C3CE;
          padding-top: 10px;
        }
        @media (max-width: 720px) {
          .bsa-main { 
            grid-template-columns: 1fr;
            grid-template-rows: auto 1fr;
            height: auto;
            min-height: 720px;
          }
          .bsa-chat-col {
            min-height: 580px;
          }
          .bsa-kb {
            flex-direction: row !important;
            overflow-x: auto;
            border-right: none !important;
            border-bottom: 1px dashed var(--paper-line);
          }
          .bsa-kb-item { min-width: 170px; flex: 0 0 auto; }
        }
      `}</style>

      <div className="bsa-shell">
        <div className="bsa-header">
          <svg className="bsa-seal" viewBox="0 0 100 100" fill="none">
            <circle cx="50" cy="50" r="46" stroke="#C79A4B" strokeWidth="2" strokeDasharray="4 3" />
            <circle cx="50" cy="50" r="36" stroke="#C79A4B" strokeWidth="1.5" />
            <text x="50" y="47" textAnchor="middle" fontFamily="IBM Plex Mono" fontSize="15" fill="#C79A4B" fontWeight="600">BIS</text>
            <text x="50" y="62" textAnchor="middle" fontFamily="IBM Plex Mono" fontSize="7" fill="#C79A4B" letterSpacing="1">SAHAYAK</text>
          </svg>
          <div>
            <div className="bsa-title">BIS Sahayak</div>
            <div className="bsa-subtitle">AI Assistant for Indian Standards &amp; BIS Services</div>
          </div>
        </div>

        <div className="bsa-main">
          <div className="bsa-kb">
            <div className="bsa-kb-label"><BookOpen size={13} /> Knowledge base</div>
            {KB.map((doc) => (
              <div className="bsa-kb-item" key={doc.code}>
                <span className="bsa-kb-code">{doc.code}</span>
                <span className="bsa-kb-title">{doc.title}</span>
              </div>
            ))}
          </div>

          <div className="bsa-chat-col">
            <div className="bsa-messages" ref={scrollRef}>
              {messages.map((m, i) => {
                if (m.role === "intro") {
                  return (
                    <div className="bsa-msg-intro" key={i}>
                      <div className="bsa-bubble">{m.content}</div>
                    </div>
                  );
                }
                if (m.role === "user") {
                  return (
                    <div className="bsa-msg-user" key={i}>
                      <div className="bsa-bubble">{m.content}</div>
                    </div>
                  );
                }
                return (
                  <div className="bsa-msg-assistant" key={i}>
                    <div className={`bsa-bubble ${m.grounded ? "" : "ungrounded"}`}>{m.content}</div>
                    <div className="bsa-meta">
                      {m.grounded ? (
                        <span className="bsa-stamp"><ShieldCheck size={12} /> Verified</span>
                      ) : (
                        <span className="bsa-flag"><AlertTriangle size={12} /> Not in knowledge base</span>
                      )}
                      {m.sources && m.sources.map((s) => (
                        <span className="bsa-source-tag" key={s}>{s}</span>
                      ))}
                    </div>
                  </div>
                );
              })}
              {loading && (
                <div className="bsa-msg-assistant">
                  <div className="bsa-bubble bsa-loading">
                    <Loader2 className="bsa-spin" size={14} /> Checking the knowledge base…
                  </div>
                </div>
              )}
            </div>

            <div className="bsa-chips">
              {SAMPLE_QUESTIONS.map((q) => (
                <button key={q} className="bsa-chip" onClick={() => handleSend(q)} disabled={loading}>
                  {q}
                </button>
              ))}
            </div>

            <div className="bsa-inputbar">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !loading) handleSend(input);
                }}
                placeholder="Ask about BIS certification, hallmarking, testing labs..."
              />
              <button onClick={() => handleSend(input)} disabled={loading || !input.trim()}>
                {loading ? <Loader2 className="bsa-spin" size={18} /> : <Send size={18} />}
              </button>
            </div>
          </div>
        </div>
        <div className="bsa-disclaimer">Demo knowledge base — 13 sample BIS topics only, for illustration, not exhaustive or legally authoritative.</div>
      </div>
    </div>
  );
}
