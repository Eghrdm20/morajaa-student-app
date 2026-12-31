import express from 'express';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load local .env file if present (never overrides already-set env vars)
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (key && process.env[key] === undefined) process.env[key] = val;
  }
}

const app = express();
const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || (
  process.env.K_SERVICE || process.env.RENDER || process.env.RAILWAY_ENVIRONMENT || process.env.NODE_ENV === 'production'
    ? '0.0.0.0'
    : '127.0.0.1'
);

app.use(express.json({ limit: '4mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 12 * 1024 * 1024 }
});

// Server-side activation codes (supports env-configured codes from Render/Cloud Run)
const ACTIVATION_CODES = new Map();
if (process.env.DISABLE_DEMO_CODES !== 'true') {
  ACTIVATION_CODES.set('MORAJA-PRO-DEMO', { plan: 'monthly', labelAr: 'باقة Pro الشهرية (تجريبية)', days: 30, priceMad: 35 });
  ACTIVATION_CODES.set('BAC-2027-PACK', { plan: 'exam_pack', labelAr: 'عرض الامتحانات (3 أشهر)', days: 90, priceMad: 99 });
  ACTIVATION_CODES.set('CIH-DEMO-99', { plan: 'exam_pack', labelAr: 'تفعيل عبر CIH Bank (تجريبي)', days: 90, priceMad: 99 });
  ACTIVATION_CODES.set('CASHPLUS-35', { plan: 'monthly', labelAr: 'تفعيل عبر Cash Plus (تجريبي)', days: 30, priceMad: 35 });
}

for (const code of String(process.env.PRO_MONTHLY_CODES || '').split(',').map((s) => s.trim().toUpperCase()).filter(Boolean)) {
  ACTIVATION_CODES.set(code, { plan: 'monthly', labelAr: 'باقة Pro الشهرية', days: 30, priceMad: 35 });
}
for (const code of String(process.env.PRO_EXAM_CODES || '').split(',').map((s) => s.trim().toUpperCase()).filter(Boolean)) {
  ACTIVATION_CODES.set(code, { plan: 'exam_pack', labelAr: 'عرض الامتحانات (3 أشهر)', days: 90, priceMad: 99 });
}

const PLAN_CATALOG = {
  monthly: { plan: 'monthly', labelAr: 'باقة Pro الشهرية', days: 30, priceMad: 35, prefix: 'MRJ-M' },
  exam_pack: { plan: 'exam_pack', labelAr: 'عرض الامتحانات (3 أشهر)', days: 90, priceMad: 99, prefix: 'MRJ-E' }
};

function getSupabaseConfig() {
  const url = String(process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const key = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !key) return null;
  return { url, key };
}

async function supabaseRequest(restPath, { method = 'GET', body, prefer } = {}) {
  const cfg = getSupabaseConfig();
  if (!cfg) throw new Error('SUPABASE_NOT_CONFIGURED');

  const headers = {
    apikey: cfg.key,
    Authorization: `Bearer ${cfg.key}`,
    'Content-Type': 'application/json'
  };
  if (prefer) headers.Prefer = prefer;

  const resp = await fetch(`${cfg.url}/rest/v1/${restPath}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  const text = await resp.text();
  let data = null;
  if (text) {
    try { data = JSON.parse(text); } catch { data = text; }
  }
  if (!resp.ok) {
    const msg = typeof data === 'object' && data?.message ? data.message : `Supabase HTTP ${resp.status}`;
    const err = new Error(msg);
    err.status = resp.status;
    err.details = data;
    throw err;
  }
  return data;
}

async function supabaseAuthRequest(authPath, { method = 'GET', body, bearer } = {}) {
  const cfg = getSupabaseConfig();
  if (!cfg) throw new Error('SUPABASE_NOT_CONFIGURED');

  const headers = {
    apikey: cfg.key,
    Authorization: `Bearer ${bearer || cfg.key}`,
    'Content-Type': 'application/json'
  };
  const resp = await fetch(`${cfg.url}/auth/v1/${authPath}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });
  const text = await resp.text();
  let data = null;
  if (text) {
    try { data = JSON.parse(text); } catch { data = text; }
  }
  if (!resp.ok) {
    const msg =
      (typeof data === 'object' && (data?.msg || data?.error_description || data?.message || data?.error))
      || `Auth HTTP ${resp.status}`;
    const err = new Error(msg);
    err.status = resp.status;
    err.details = data;
    throw err;
  }
  return data;
}

async function getOptionalStudentUser(req) {
  const cfg = getSupabaseConfig();
  if (!cfg) return null;
  const authHeader = String(req.headers.authorization || '');
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return null;
  try {
    const user = await supabaseAuthRequest('user', { bearer: token });
    return user?.id ? { id: user.id, email: user.email || '', token } : null;
  } catch {
    return null;
  }
}

async function requireStudentAuth(req, res, next) {
  if (!getSupabaseConfig()) {
    return res.status(503).json({
      error: 'المزامنة السحابية غير مربوطة بعد. أضف SUPABASE_URL و SUPABASE_SERVICE_ROLE_KEY في Render.',
      needsSupabase: true
    });
  }
  const user = await getOptionalStudentUser(req);
  if (!user) {
    return res.status(401).json({ error: 'جلسة الحساب منتهية أو غير صالحة. يرجى تسجيل الدخول.' });
  }
  req.studentUser = user;
  return next();
}

function generateUniqueCode(planKey) {
  const meta = PLAN_CATALOG[planKey] || PLAN_CATALOG.exam_pack;
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(8);
  let part = '';
  for (let i = 0; i < 8; i += 1) {
    part += alphabet[bytes[i] % alphabet.length];
  }
  return `${meta.prefix}-${part.slice(0, 4)}-${part.slice(4, 8)}`;
}

// HMAC-signed admin session token (12h TTL, no DB session table needed)
const ADMIN_TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

function safeEqual(a, b) {
  const ab = Buffer.from(String(a || ''));
  const bb = Buffer.from(String(b || ''));
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

function createAdminToken(secret) {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + ADMIN_TOKEN_TTL_MS })).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token, secret) {
  if (!token || !secret || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  if (!safeEqual(sig, expected)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return Number(parsed?.exp) > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req, res, next) {
  const adminPassword = String(process.env.ADMIN_PASSWORD || '').trim();
  if (!adminPassword) {
    return res.status(503).json({
      error: 'لوحة المدير غير مفعّلة بعد. أضف ADMIN_PASSWORD في متغيرات البيئة على Render.',
      needsAdminPassword: true
    });
  }
  const authHeader = String(req.headers.authorization || '');
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!verifyAdminToken(token, adminPassword)) {
    return res.status(401).json({ error: 'جلسة المدير غير صالحة أو منتهية. يرجى تسجيل الدخول.' });
  }
  return next();
}

const DEFAULT_DAILY_FREE_LIMIT = 2;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const GEMINI_FALLBACK_MODEL = 'gemini-2.0-flash';

// Public app & local payment configuration (set in Render Environment Variables to keep personal details off GitHub)
app.get('/api/config', (_req, res) => {
  const cihRib = String(process.env.CIH_RIB || '').trim();
  const cihHolder = String(process.env.CIH_HOLDER_NAME || '').trim();
  const cashPlusPhone = String(process.env.CASHPLUS_PHONE || '').trim();
  const whatsappPhone = String(process.env.WHATSAPP_NUMBER || '').trim();
  res.json({
    dailyFreeLimit: DEFAULT_DAILY_FREE_LIMIT,
    demoCodesEnabled: process.env.DISABLE_DEMO_CODES !== 'true',
    supabaseEnabled: Boolean(getSupabaseConfig()),
    payment: {
      cihRib,
      cihHolder,
      cashPlusPhone,
      whatsappPhone,
      configured: Boolean(cihRib || cashPlusPhone || whatsappPhone)
    }
  });
});

async function callGeminiGenerate({ contents, generationConfig }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const models = GEMINI_MODEL === GEMINI_FALLBACK_MODEL
    ? [GEMINI_MODEL]
    : [GEMINI_MODEL, GEMINI_FALLBACK_MODEL];

  let lastErr = null;
  for (const model of models) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents, generationConfig })
    });
    if (resp.ok) {
      const payload = await resp.json();
      const raw = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!raw) throw new Error(`Empty response from ${model}`);
      return { raw, model };
    }
    const errText = await resp.text().catch(() => '');
    lastErr = new Error(`Gemini ${model} HTTP ${resp.status}: ${errText.slice(0, 180)}`);
    if (resp.status !== 404 && resp.status !== 400) break;
  }
  throw lastErr || new Error('Gemini request failed');
}

function parseJsonSafe(raw) {
  const cleaned = String(raw || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

// Health check
app.get('/api/health', (_req, res) => {
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);
  res.json({
    ok: true,
    app: 'MoraJaa',
    aiMode: hasGemini ? 'gemini' : 'smart-extractor',
    ocrMode: hasGemini ? 'gemini-vision' : 'browser-fallback',
    model: hasGemini ? GEMINI_MODEL : null,
    dailyFreeLimit: DEFAULT_DAILY_FREE_LIMIT
  });
});

// Cloud OCR for notebook photos (Arabic, French, handwriting & math/physics formulas)
app.post('/api/ocr-image', upload.array('files', 5), async (req, res) => {
  try {
    const files = req.files || [];
    if (!files.length) {
      return res.status(400).json({ error: 'لم يتم إرفاق أي صورة.' });
    }
    const invalid = files.find((f) => !f.mimetype.startsWith('image/'));
    if (invalid) {
      return res.status(400).json({ error: 'يرجى رفع صور فقط (JPG / PNG / WebP).' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: 'قارئ الصور السحابي (Gemini Vision) غير مفعّل بعد — يرجى إضافة GEMINI_API_KEY أو استعمال القارئ المحلي في المتصفح.',
        needsApiKey: true
      });
    }

    const parts = [
      {
        text: `أنت قارئ ضوئي (OCR) خبير في قراءة دفاتر ومطبوعات الطلاب في المغرب (عربية مكتوبة بخط اليد، فرنسية، ومصطلحات أو معادلات رياضيات وفيزياء واقتصاد).
استخرج كل النص المكتوب في هذه الصورة/الصور بدقة عالية، مرتباً حسب الفقرات والعناوين.
- حافظ على الرموز والمعادلات الرياضية والفيزيائية بشكل واضح (مثل v = λ·N).
- أضف فاصلاً "--- صفحة X ---" إذا كانت هناك أكثر من صورة.
- لا تضف أي شرح أو تعليق من عندك؛ أرجع النص المستخرج فقط.`
      },
      ...files.map((f) => ({
        inlineData: {
          mimeType: f.mimetype,
          data: f.buffer.toString('base64')
        }
      }))
    ];

    const result = await callGeminiGenerate({
      contents: [{ parts }],
      generationConfig: { temperature: 0.1 }
    });

    const text = (result?.raw || '').trim();
    if (!text) {
      return res.status(422).json({ error: 'لم يُعثر على نص واضح في الصورة. جرّب تصوير الصفحة بإضاءة أفضل.' });
    }

    return res.json({
      pages: files.length,
      charCount: text.length,
      model: result.model,
      ocrMode: 'gemini-vision',
      text: text.slice(0, 20000)
    });
  } catch (err) {
    console.error('OCR error:', err.message);
    return res.status(500).json({ error: 'تعذر قراءة الصورة عبر Gemini Vision. تأكد من صلاحية المفتاح وحاول مجدداً.' });
  }
});

// Extract text from uploaded PDF
app.post('/api/extract-pdf', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'لم يتم إرفاق أي ملف PDF.' });
    }
    const isPdf = req.file.mimetype === 'application/pdf' || req.file.originalname.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      return res.status(400).json({ error: 'يرجى رفع ملف بصيغة PDF فقط.' });
    }
    const parsed = await pdfParse(req.file.buffer);
    const text = (parsed.text || '').replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim();
    if (!text) {
      // If Gemini Vision is configured, attempt scanned-PDF extraction directly via inline PDF
      if (process.env.GEMINI_API_KEY && req.file.buffer.length <= 8 * 1024 * 1024) {
        try {
          const ocrResult = await callGeminiGenerate({
            contents: [{
              parts: [
                { text: 'استخرج كامل النص والمعادلات من ملف PDF الممسوح ضوئياً هذا بدقة، دون أي تعليق إضافي.' },
                { inlineData: { mimeType: 'application/pdf', data: req.file.buffer.toString('base64') } }
              ]
            }],
            generationConfig: { temperature: 0.1 }
          });
          const scannedText = (ocrResult?.raw || '').trim();
          if (scannedText) {
            return res.json({
              filename: req.file.originalname,
              pages: parsed.numpages || 1,
              charCount: scannedText.length,
              ocrMode: 'gemini-vision-pdf',
              model: ocrResult.model,
              text: scannedText.slice(0, 20000)
            });
          }
        } catch (pdfOcrErr) {
          console.warn('Scanned PDF OCR fallback failed:', pdfOcrErr.message);
        }
      }
      return res.status(422).json({
        error: 'هذا الملف عبارة عن صور ممسوحة ضوئياً لا تحتوي على نص مباشر. أضف GEMINI_API_KEY لقراءته سحابياً أو ارفع صورة واضحة.'
      });
    }
    return res.json({
      filename: req.file.originalname,
      pages: parsed.numpages || 1,
      charCount: text.length,
      text: text.slice(0, 20000)
    });
  } catch (err) {
    console.error('PDF extract error:', err.message);
    return res.status(500).json({ error: 'تعذر قراءة ملف PDF. تأكد من أنه غير محمي بكلمة مرور.' });
  }
});

// Gemini LLM summarization helper (supports Arabic Fusha, French & Moroccan Darija)
async function summarizeWithGemini({ title, subject, text }) {
  if (!process.env.GEMINI_API_KEY) return null;

  const prompt = `أنت أستاذ ومساعد تعليمي مغربي خبير في تحضير طلاب البكالوريا (الوطني/الجهوي) وامتحانات الجامعة المغربية.
عنوان الدرس: ${title}
المادة: ${subject}
النص الأصلي:
"""
${text.slice(0, 14000)}
"""

أرجع JSON فقط (بدون markdown fences أو أي نص إضافي) بهذه البنية بالضبط:
{
  "summaries": {
    "ar": { "headline": "...", "keyPoints": ["5 إلى 6 نقاط مركزة"], "concepts": [{"term":"...","def":"..."}], "examTip": "..." },
    "fr": { "headline": "...", "keyPoints": ["5 à 6 points clés"], "concepts": [{"term":"...","def":"..."}], "examTip": "..." },
    "darija": { "headline": "...", "keyPoints": ["5 إلى 6 نقاط مشروحة بالدارجة المغربية المبسطة والطبيعية"], "concepts": [{"term":"...","def":"شرح مفهوم بالدارجة المغربية"}], "examTip": "..." }
  },
  "flashcards": [
    { "front": "...", "backAr": "...", "backFr": "...", "backDarija": "..." }
  ],
  "qcm": [
    {
      "question": "...",
      "options": ["...", "...", "...", "..."],
      "correctIndex": 0,
      "explanationAr": "شرح واضح لماذا الجواب الصحيح هو الصحيح ولماذا الخيارات الأخرى خاطئة",
      "explanationFr": "Explication claire du bon choix et de l'erreur fréquente",
      "explanationDarija": "شرح بالدارجة المغربية علاش هاد الجواب هو الصحيح وفين كيغلطو التلاميذ"
    }
  ]
}
المعايير:
- ولّد 4 إلى 6 بطاقات مراجعة (flashcards) تغطي أهم التعاريف والعلاقات أو الفلاسفة/القوانين.
- ولّد 4 إلى 5 أسئلة QCM متدرجة الصعوبة بأربعة خيارات منطقية ومشتتات قريبة من فخاخ الامتحانات.
- يجب أن يكون "correctIndex" عدداً صحيحاً من 0 إلى 3 يطابق الخيار الصحيح تماماً.
- حافظ على الدارجة المغربية السلسة والمهذبة والمفهومة لكل طالب مغربي (دون تكلف).`;

  const result = await callGeminiGenerate({
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.25, responseMimeType: 'application/json' }
  });
  if (!result) return null;
  const parsed = parseJsonSafe(result.raw);
  return { data: parsed, model: result.model };
}

// Smart deterministic NLP/extractor when running without an external API key
function buildSmartLesson({ title, subject, text }) {
  const cleanText = text.replace(/\r/g, '').replace(/[ \t]+/g, ' ').trim();
  const rawLines = cleanText
    .split(/[\n]+/)
    .map((l) => l.replace(/^[-•*\d.)]+\s*/, '').trim())
    .filter((l) => l.length >= 16);

  const sentences = (rawLines.length >= 4
    ? rawLines
    : cleanText.split(/(?<=[.؟!؛])\s+/).map((s) => s.trim()).filter((s) => s.length >= 18)
  ).slice(0, 14);

  const keyPointsRaw = sentences.slice(0, 6);
  while (keyPointsRaw.length < 3) {
    keyPointsRaw.push(
      `يركز درس "${title}" في مادة ${subject} على الفهم الدقيق للمفاهيم الأساسية وربطها بالمنهجية المطلوبة في الامتحان.`
    );
  }

  // Extract candidate term: definition pairs
  const concepts = [];
  for (const line of sentences) {
    const match = line.match(/^([^:：\-–]{2,38})\s*[:：\-–]\s*(.{12,180})$/);
    if (match && concepts.length < 5) {
      concepts.push({ term: match[1].trim(), def: match[2].trim() });
    }
  }
  if (concepts.length < 3) {
    const words = Array.from(
      new Set(
        cleanText
          .split(/[\s،,.;:!?()[\]{}"'«»]+/)
          .filter((w) => w.length >= 5 && !/^(الذي|التي|الذين|حيث|ذلك|هذا|هذه|على|إلى|عن|في|من|مع|أن|إن|كان|تكون|يمكن|يجب|بين|بعد|قبل|كل|cette|dans|pour|avec|plus|sont|nous|vous|leur|elles|comme|mais|donc|entre)$/.test(w.toLowerCase()))
      )
    );
    const chosen = words.slice(0, 4);
    chosen.forEach((term, idx) => {
      const ctx = sentences.find((s) => s.includes(term)) || keyPointsRaw[idx % keyPointsRaw.length];
      if (!concepts.some((c) => c.term === term)) {
        concepts.push({
          term,
          def: ctx.length > 130 ? `${ctx.slice(0, 127)}...` : ctx
        });
      }
    });
  }

  const isFrench = (cleanText.match(/[a-zA-ZÀ-ÿ]/g) || []).length > (cleanText.match(/[\u0600-\u06FF]/g) || []).length;

  const arPoints = keyPointsRaw.map((p, i) => `الفكرة ${i + 1}: ${p}`);
  const frPoints = keyPointsRaw.map((p, i) =>
    isFrench
      ? `Point clé ${i + 1} : ${p}`
      : `Point ${i + 1} (${subject}) : retenu à partir de "${p.slice(0, 110)}${p.length > 110 ? '…' : ''}"`
  );
  const darijaIntros = [
    'بكل بساطة، هاد الدرس كيهضر على:',
    'لي خصك تعقل عليه للامتحان هو:',
    'فكرة وحدة أخرى مهمة بزاف:',
    'باش تفهمها مزيان وتجاوب بسرعة:',
    'زيادة على هادشي، رد البال لهادي:',
    'الخلاصة اللي غتنفعك فـ القولة/التمرين:'
  ];
  const darijaPoints = keyPointsRaw.map((p, i) => `${darijaIntros[i % darijaIntros.length]} ${p}`);

  const flashcards = concepts.slice(0, 5).map((c) => ({
    front: `ما المقصود بـ "${c.term}" في درس ${title}؟`,
    backAr: c.def,
    backFr: isFrench ? `${c.term} : ${c.def}` : `Notion clé « ${c.term} » — ${c.def}`,
    backDarija: `بالمختصر المفيد، "${c.term}" كيعني: ${c.def}`
  }));

  if (flashcards.length < 3) {
    flashcards.push({
      front: `ما هي الفكرة المركزية في درس ${title}؟`,
      backAr: keyPointsRaw[0],
      backFr: frPoints[0],
      backDarija: `باختصار، ${keyPointsRaw[0]}`
    });
  }

  const qcm = [];
  const poolDefs = concepts.map((c) => c.def);
  const fallbackDistractors = [
    'مفهوم ثانوي لا علاقة له بمحور الدرس الأساسي.',
    'قاعدة تُستعمل فقط في مادة مغايرة خارج برنامج الامتحان.',
    'نتيجة خاطئة تخلط بين السبب والنتيجة في التحليل.',
    'تفسير عام غير دقيق لا يعتمد على معطيات الدرس.'
  ];

  concepts.slice(0, 4).forEach((c, idx) => {
    const others = poolDefs.filter((_, j) => j !== idx);
    while (others.length < 3) {
      others.push(fallbackDistractors[others.length % fallbackDistractors.length]);
    }
    const shortDef = (s) => (s.length > 95 ? `${s.slice(0, 92)}…` : s);
    const correctOption = shortDef(c.def);
    const rawOptions = [
      { text: correctOption, isCorrect: true },
      { text: shortDef(others[0]), isCorrect: false },
      { text: shortDef(others[1]), isCorrect: false },
      { text: shortDef(others[2]), isCorrect: false }
    ];
    // Deterministic shuffle per index
    const shift = idx % 4;
    const rotated = rawOptions.map((_, i) => rawOptions[(i + shift) % 4]);
    const correctIndex = rotated.findIndex((o) => o.isCorrect);

    qcm.push({
      question: `حسب درس "${title}"، أي تعريف أو فكرة تناسب "${c.term}"؟`,
      options: rotated.map((o) => o.text),
      correctIndex,
      explanationAr: `الجواب الصحيح هو "${correctOption}" لأن هذا هو التعريف المرتبط مباشرة بـ "${c.term}" في الدرس. الخيارات الأخرى تخص مفاهيم مختلفة أو تفسيرات غير مطابقة.`,
      explanationFr: `La bonne réponse correspond directement à la notion « ${c.term} » telle qu'elle est présentée dans le cours. Les autres propositions appartiennent à d'autres notions.`,
      explanationDarija: `الجواب الصحيح هو هاداك اللي كيشرح "${c.term}" نيشان. إلا ختاريتي جواب آخر، راك خلطتي بينو وبين مفهوم تاني فـ الدرس.`
    });
  });

  if (qcm.length === 0) {
    qcm.push({
      question: `ما هي أهم نقطة يمكن استخلاصها من درس "${title}"؟`,
      options: [
        keyPointsRaw[0].slice(0, 92),
        'تجاهل التعاريف الأساسية والاعتماد على الحفظ بدون فهم.',
        'الخلط بين محاور الدرس وعدم تنظيم الأفكار.',
        'الاكتفاء بعنوان الدرس دون مراجعة الأمثلة.'
      ],
      correctIndex: 0,
      explanationAr: `النقطة الأولى تلخص جوهر الدرس مباشرة: ${keyPointsRaw[0]}`,
      explanationFr: `Le premier choix résume l'idée essentielle du cours.`,
      explanationDarija: `هاد الاختيار هو اللي فيه خلاصة الدرس بالضبط، أما الباقي غير أخطاء شائعة فـ المراجعة.`
    });
  }

  return {
    id: `lesson-${crypto.randomUUID().slice(0, 8)}`,
    title,
    subject,
    createdAt: new Date().toISOString(),
    sourceMode: 'smart-extractor',
    wordCount: cleanText.split(/\s+/).length,
    summaries: {
      ar: {
        headline: `ملخص مركز لدرس ${title} (${subject})`,
        keyPoints: arPoints,
        concepts,
        examTip: `في امتحان ${subject}، احرص على توظيف المفاهيم الأساسية (${concepts.slice(0, 2).map((c) => c.term).join('، ') || title}) مع مثال تطبيقي واضح لضمان نقط المنهجية.`
      },
      fr: {
        headline: `Fiche de révision — ${title} (${subject})`,
        keyPoints: frPoints,
        concepts: concepts.map((c) => ({ term: c.term, def: c.def })),
        examTip: `Pour l'examen (${subject}), structurez votre réponse autour des notions clés et illustrez chaque idée par un exemple précis.`
      },
      darija: {
        headline: `هاك الخلاصة بالدارجة: ${title}`,
        keyPoints: darijaPoints,
        concepts: concepts.map((c) => ({ term: c.term, def: `معناها ببساطة: ${c.def}` })),
        examTip: `نصيحة للوطني/الامتحان: بدا بالتعريف ديال (${concepts.slice(0, 2).map((c) => c.term).join(' و ') || title})، ومن بعد عطـي مثال واحد باش تضمن النقطة ديالك كاملة.`
      }
    },
    flashcards,
    qcm
  };
}

// Summarize lesson endpoint
app.post('/api/summarize', async (req, res) => {
  try {
    const title = String(req.body?.title || '').trim() || 'درس جديد';
    const subject = String(req.body?.subject || '').trim() || 'مادة عامة';
    const text = String(req.body?.text || '').trim();

    if (text.length < 20) {
      return res.status(400).json({ error: 'النص قصير جداً. أدخل على الأقل فقرة قصيرة أو ارفع ملف الدرس.' });
    }

    let lesson;
    if (process.env.GEMINI_API_KEY) {
      try {
        const aiResult = await summarizeWithGemini({ title, subject, text });
        if (aiResult?.data?.summaries?.ar) {
          lesson = {
            id: `lesson-${crypto.randomUUID().slice(0, 8)}`,
            title,
            subject,
            createdAt: new Date().toISOString(),
            sourceMode: 'gemini',
            aiModel: aiResult.model,
            wordCount: text.split(/\s+/).length,
            ...aiResult.data
          };
        }
      } catch (aiErr) {
        console.warn('Gemini fallback triggered:', aiErr.message);
      }
    }

    if (!lesson) {
      lesson = buildSmartLesson({ title, subject, text });
    }

    return res.json({ lesson });
  } catch (err) {
    console.error('Summarize error:', err.message);
    return res.status(500).json({ error: 'حدث خطأ أثناء تلخيص الدرس. حاول مرة أخرى.' });
  }
});

// Redeem Moroccan local payment activation code (Supabase atomic single-use + optional env/demo codes)
app.post('/api/redeem-code', async (req, res) => {
  const code = String(req.body?.code || '').trim().toUpperCase();
  const deviceId = String(req.body?.deviceId || '').trim().slice(0, 120) || null;

  if (!code) {
    return res.status(400).json({ error: 'يرجى إدخال كود التفعيل.' });
  }

  const authUser = await getOptionalStudentUser(req);

  // 1) Try Supabase atomic single-use redemption first if configured
  if (getSupabaseConfig()) {
    try {
      const existingRows = await supabaseRequest(
        `activation_codes?code=eq.${encodeURIComponent(code)}&select=code,plan,label_ar,days,price_mad,status,device_id,user_id,expires_at`
      );
      if (Array.isArray(existingRows) && existingRows.length > 0) {
        const row = existingRows[0];
        if (row.status === 'revoked') {
          return res.status(403).json({ error: 'تم إلغاء هذا الكود. تواصل معنا عبر واتساب للمساعدة.' });
        }
        if (row.status === 'used') {
          const notExpired = row.expires_at && new Date(row.expires_at).getTime() > Date.now();
          const sameUser = Boolean(authUser && row.user_id && row.user_id === authUser.id);
          const sameDevice = Boolean(deviceId && row.device_id && row.device_id === deviceId);
          if ((sameUser || sameDevice) && notExpired) {
            return res.json({
              success: true,
              restored: true,
              code: row.code,
              plan: row.plan,
              labelAr: row.label_ar,
              days: row.days,
              priceMad: row.price_mad,
              expiresAt: row.expires_at
            });
          }
          return res.status(409).json({
            error: 'هذا الكود تم استعماله مسبقاً على حساب أو جهاز آخر. كل كود صالح لطالب واحد فقط.'
          });
        }

        const nowIso = new Date().toISOString();
        const expiresAt = new Date(Date.now() + Number(row.days) * 24 * 60 * 60 * 1000).toISOString();
        const patchBody = {
          status: 'used',
          used_at: nowIso,
          expires_at: expiresAt,
          device_id: deviceId
        };
        if (authUser?.id) patchBody.user_id = authUser.id;

        const updatedRows = await supabaseRequest(
          `activation_codes?code=eq.${encodeURIComponent(code)}&status=eq.active&select=code,plan,label_ar,days,price_mad,expires_at`,
          {
            method: 'PATCH',
            prefer: 'return=representation',
            body: patchBody
          }
        );

        if (!Array.isArray(updatedRows) || updatedRows.length === 0) {
          return res.status(409).json({ error: 'تم تفعيل هذا الكود للتو. كل كود للاستعمال مرة واحدة فقط.' });
        }

        const activated = updatedRows[0];
        if (authUser?.id) {
          supabaseRequest('student_data?on_conflict=user_id', {
            method: 'POST',
            prefer: 'resolution=merge-duplicates',
            body: { user_id: authUser.id, email: authUser.email, pro_code: activated.code, updated_at: nowIso }
          }).catch(() => {});
        }
        return res.json({
          success: true,
          code: activated.code,
          plan: activated.plan,
          labelAr: activated.label_ar,
          days: activated.days,
          priceMad: activated.price_mad,
          expiresAt: activated.expires_at
        });
      }
    } catch (err) {
      console.error('Supabase redeem error:', err.message);
      return res.status(502).json({ error: 'تعذر التحقق من الكود عبر قاعدة البيانات حالياً. حاول بعد قليل.' });
    }
  }

  // 2) Fallback: env/demo codes (when not stored in Supabase)
  const match = ACTIVATION_CODES.get(code);
  if (!match) {
    return res.status(404).json({
      error: process.env.DISABLE_DEMO_CODES === 'true'
        ? 'الكود غير صالح. تأكد من كتابته بشكل صحيح.'
        : 'الكود غير صالح. تأكد من كتابته بشكل صحيح (جرب الكود التجريبي: MORAJA-PRO-DEMO أو BAC-2027-PACK).'
    });
  }
  const expiresAt = new Date(Date.now() + match.days * 24 * 60 * 60 * 1000).toISOString();
  return res.json({
    success: true,
    code,
    plan: match.plan,
    labelAr: match.labelAr,
    days: match.days,
    priceMad: match.priceMad,
    expiresAt
  });
});

// Verify Pro status against Supabase so revoked or expired codes lose access
app.post('/api/pro-status', async (req, res) => {
  const code = String(req.body?.code || '').trim().toUpperCase();
  const deviceId = String(req.body?.deviceId || '').trim().slice(0, 120);
  if (!getSupabaseConfig() || !code) {
    return res.json({ checked: false, active: null });
  }
  try {
    const rows = await supabaseRequest(
      `activation_codes?code=eq.${encodeURIComponent(code)}&select=code,plan,label_ar,status,device_id,expires_at`
    );
    if (!Array.isArray(rows) || rows.length === 0) {
      return res.json({ checked: false, active: null });
    }
    const row = rows[0];
    const notExpired = row.expires_at && new Date(row.expires_at).getTime() > Date.now();
    const deviceOk = !row.device_id || !deviceId || row.device_id === deviceId;
    const isActive = row.status === 'used' && Boolean(notExpired) && deviceOk;
    return res.json({
      checked: true,
      active: isActive,
      status: row.status,
      plan: row.plan,
      labelAr: row.label_ar,
      expiresAt: row.expires_at
    });
  } catch (err) {
    console.warn('Pro status check failed:', err.message);
    return res.json({ checked: false, active: null });
  }
});

// ======================== ADMIN API (/admin) ========================

app.get('/api/admin/config', (_req, res) => {
  res.json({
    adminConfigured: Boolean(String(process.env.ADMIN_PASSWORD || '').trim()),
    supabaseConfigured: Boolean(getSupabaseConfig())
  });
});

app.post('/api/admin/login', (req, res) => {
  const adminPassword = String(process.env.ADMIN_PASSWORD || '').trim();
  if (!adminPassword) {
    return res.status(503).json({
      error: 'أضف ADMIN_PASSWORD في إعدادات البيئة على Render لتفعيل لوحة المدير.',
      needsAdminPassword: true
    });
  }
  const password = String(req.body?.password || '');
  if (!safeEqual(password, adminPassword)) {
    return res.status(401).json({ error: 'كلمة المرور غير صحيحة.' });
  }
  const token = createAdminToken(adminPassword);
  return res.json({ token, expiresInMs: ADMIN_TOKEN_TTL_MS });
});

app.get('/api/admin/codes', requireAdmin, async (req, res) => {
  if (!getSupabaseConfig()) {
    return res.status(503).json({
      error: 'قاعدة بيانات Supabase غير مربوطة بعد. أضف SUPABASE_URL و SUPABASE_SERVICE_ROLE_KEY في Render.',
      needsSupabase: true
    });
  }
  try {
    const statusFilter = String(req.query?.status || '').trim();
    const query = ['select=*', 'order=created_at.desc', 'limit=250'];
    if (['active', 'used', 'revoked'].includes(statusFilter)) {
      query.push(`status=eq.${statusFilter}`);
    }
    const rows = await supabaseRequest(`activation_codes?${query.join('&')}`);
    const list = Array.isArray(rows) ? rows : [];
    const summary = {
      total: list.length,
      active: list.filter((r) => r.status === 'active').length,
      used: list.filter((r) => r.status === 'used').length,
      revoked: list.filter((r) => r.status === 'revoked').length,
      revenueMad: list
        .filter((r) => r.status === 'used')
        .reduce((acc, r) => acc + (Number(r.price_mad) || 0), 0)
    };
    return res.json({ codes: list, summary });
  } catch (err) {
    console.error('Admin list codes error:', err.message);
    return res.status(502).json({ error: `خطأ من Supabase: ${err.message}` });
  }
});

app.post('/api/admin/codes', requireAdmin, async (req, res) => {
  if (!getSupabaseConfig()) {
    return res.status(503).json({
      error: 'قاعدة بيانات Supabase غير مربوطة بعد. أضف SUPABASE_URL و SUPABASE_SERVICE_ROLE_KEY في Render.',
      needsSupabase: true
    });
  }
  try {
    const planKey = req.body?.plan === 'monthly' ? 'monthly' : 'exam_pack';
    const meta = PLAN_CATALOG[planKey];
    const studentName = String(req.body?.studentName || '').trim().slice(0, 80) || null;
    const studentPhone = String(req.body?.studentPhone || '').trim().slice(0, 30) || null;
    const note = String(req.body?.note || '').trim().slice(0, 200) || null;
    const code = generateUniqueCode(planKey);

    const inserted = await supabaseRequest('activation_codes?select=*', {
      method: 'POST',
      prefer: 'return=representation',
      body: {
        code,
        plan: meta.plan,
        label_ar: meta.labelAr,
        days: meta.days,
        price_mad: meta.priceMad,
        status: 'active',
        student_name: studentName,
        student_phone: studentPhone,
        note
      }
    });
    return res.status(201).json({ code: Array.isArray(inserted) ? inserted[0] : inserted });
  } catch (err) {
    console.error('Admin create code error:', err.message);
    return res.status(502).json({ error: `تعذر إنشاء الكود: ${err.message}` });
  }
});

app.patch('/api/admin/codes/:code', requireAdmin, async (req, res) => {
  if (!getSupabaseConfig()) {
    return res.status(503).json({ error: 'قاعدة بيانات Supabase غير مربوطة بعد.' });
  }
  const code = String(req.params.code || '').trim().toUpperCase();
  const action = String(req.body?.action || '').trim();
  let patchBody;
  if (action === 'revoke') {
    patchBody = { status: 'revoked' };
  } else if (action === 'reset') {
    patchBody = { status: 'active', used_at: null, expires_at: null, device_id: null };
  } else {
    return res.status(400).json({ error: 'إجراء غير صالح (استخدم revoke أو reset).' });
  }

  try {
    const updated = await supabaseRequest(
      `activation_codes?code=eq.${encodeURIComponent(code)}&select=*`,
      { method: 'PATCH', prefer: 'return=representation', body: patchBody }
    );
    if (!Array.isArray(updated) || updated.length === 0) {
      return res.status(404).json({ error: 'الكود غير موجود.' });
    }
    return res.json({ code: updated[0] });
  } catch (err) {
    console.error('Admin update code error:', err.message);
    return res.status(502).json({ error: `تعذر تحديث الكود: ${err.message}` });
  }
});

app.delete('/api/admin/codes/:code', requireAdmin, async (req, res) => {
  if (!getSupabaseConfig()) {
    return res.status(503).json({ error: 'قاعدة بيانات Supabase غير مربوطة بعد.' });
  }
  const code = String(req.params.code || '').trim().toUpperCase();
  try {
    await supabaseRequest(`activation_codes?code=eq.${encodeURIComponent(code)}`, { method: 'DELETE' });
    return res.json({ ok: true });
  } catch (err) {
    console.error('Admin delete code error:', err.message);
    return res.status(502).json({ error: `تعذر حذف الكود: ${err.message}` });
  }
});

// ======================== STUDENT AUTH & CLOUD SYNC ========================

app.post('/api/auth/signup', async (req, res) => {
  if (!getSupabaseConfig()) {
    return res.status(503).json({
      error: 'المزامنة السحابية غير مفعّلة بعد. أضف مفاتيح Supabase في Render.',
      needsSupabase: true
    });
  }
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'يرجى إدخال بريد إلكتروني صحيح.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'كلمة المرور يجب أن تحتوي على 6 أحرف على الأقل.' });
  }
  try {
    // Create confirmed student user via Admin API so login works immediately without email friction
    await supabaseAuthRequest('admin/users', {
      method: 'POST',
      body: { email, password, email_confirm: true }
    });
    const session = await supabaseAuthRequest('token?grant_type=password', {
      method: 'POST',
      body: { email, password }
    });
    return res.status(201).json({
      user: { id: session.user?.id, email: session.user?.email || email },
      session: {
        accessToken: session.access_token,
        refreshToken: session.refresh_token,
        expiresIn: session.expires_in
      }
    });
  } catch (err) {
    const msg = String(err.message || '');
    if (/already|exists|registered/i.test(msg)) {
      return res.status(409).json({ error: 'هذا البريد الإلكتروني مسجّل مسبقاً. اختر "تسجيل الدخول".' });
    }
    return res.status(400).json({ error: 'تعذر إنشاء الحساب. تحقق من البريد وكلمة المرور.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  if (!getSupabaseConfig()) {
    return res.status(503).json({
      error: 'المزامنة السحابية غير مفعّلة بعد. أضف مفاتيح Supabase في Render.',
      needsSupabase: true
    });
  }
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (!email || !password) {
    return res.status(400).json({ error: 'أدخل البريد الإلكتروني وكلمة المرور.' });
  }
  try {
    const session = await supabaseAuthRequest('token?grant_type=password', {
      method: 'POST',
      body: { email, password }
    });
    return res.json({
      user: { id: session.user?.id, email: session.user?.email || email },
      session: {
        accessToken: session.access_token,
        refreshToken: session.refresh_token,
        expiresIn: session.expires_in
      }
    });
  } catch {
    return res.status(401).json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' });
  }
});

app.post('/api/auth/refresh', async (req, res) => {
  if (!getSupabaseConfig()) return res.status(503).json({ error: 'Supabase غير مربوط.' });
  const refreshToken = String(req.body?.refreshToken || '').trim();
  if (!refreshToken) return res.status(400).json({ error: 'Missing refresh token.' });
  try {
    const session = await supabaseAuthRequest('token?grant_type=refresh_token', {
      method: 'POST',
      body: { refresh_token: refreshToken }
    });
    return res.json({
      user: { id: session.user?.id, email: session.user?.email || '' },
      session: {
        accessToken: session.access_token,
        refreshToken: session.refresh_token,
        expiresIn: session.expires_in
      }
    });
  } catch {
    return res.status(401).json({ error: 'انتهت الجلسة. يرجى تسجيل الدخول مجدداً.' });
  }
});

app.get('/api/auth/google-url', (req, res) => {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return res.status(503).json({ error: 'المزامنة السحابية غير مفعّلة بعد.' });
  }
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
  const host = String(req.headers['x-forwarded-host'] || req.get('host') || '').split(',')[0].trim();
  const redirectTo = `${proto}://${host}/`;
  const url = `${cfg.url}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirectTo)}`;
  return res.json({ url, redirectTo });
});

app.get('/api/auth/me', requireStudentAuth, (req, res) => {
  return res.json({ user: { id: req.studentUser.id, email: req.studentUser.email } });
});

app.get('/api/sync', requireStudentAuth, async (req, res) => {
  try {
    const userId = req.studentUser.id;
    const rows = await supabaseRequest(
      `student_data?user_id=eq.${encodeURIComponent(userId)}&select=*`
    );
    const row = Array.isArray(rows) && rows.length > 0 ? rows[0] : null;

    // Also look up any active non-expired Pro code bound to this student user_id
    let pro = null;
    const codeRows = await supabaseRequest(
      `activation_codes?user_id=eq.${encodeURIComponent(userId)}&status=eq.used&order=expires_at.desc&limit=1&select=code,plan,label_ar,expires_at`
    ).catch(() => []);
    if (Array.isArray(codeRows) && codeRows.length > 0) {
      const c = codeRows[0];
      if (c.expires_at && new Date(c.expires_at).getTime() > Date.now()) {
        pro = { active: true, code: c.code, plan: c.plan, labelAr: c.label_ar, expiresAt: c.expires_at };
      }
    }

    return res.json({
      exists: Boolean(row),
      updatedAt: row?.updated_at || null,
      lessons: Array.isArray(row?.lessons) ? row.lessons : null,
      tasks: Array.isArray(row?.tasks) ? row.tasks : null,
      masteredCards: Array.isArray(row?.mastered_cards) ? row.mastered_cards : null,
      pomodorosToday: typeof row?.pomodoros_today === 'number' ? row.pomodoros_today : null,
      usage: row?.usage_date ? { date: row.usage_date, count: Number(row.usage_count) || 0 } : null,
      pro
    });
  } catch (err) {
    console.error('Sync pull error:', err.message);
    return res.status(502).json({ error: 'تعذر تحميل البيانات السحابية حالياً.' });
  }
});

app.put('/api/sync', requireStudentAuth, async (req, res) => {
  try {
    const userId = req.studentUser.id;
    const lessons = Array.isArray(req.body?.lessons) ? req.body.lessons.slice(0, 120) : [];
    const tasks = Array.isArray(req.body?.tasks) ? req.body.tasks.slice(0, 200) : [];
    const masteredCards = Array.isArray(req.body?.masteredCards) ? req.body.masteredCards.slice(0, 1000) : [];
    const pomodorosToday = Math.max(0, Math.min(200, Number(req.body?.pomodorosToday) || 0));
    const usageDate = String(req.body?.usage?.date || '').slice(0, 16) || null;
    const usageCount = Math.max(0, Math.min(500, Number(req.body?.usage?.count) || 0));
    const proCode = req.body?.proCode ? String(req.body.proCode).trim().toUpperCase().slice(0, 48) : null;
    const updatedAt = new Date().toISOString();

    await supabaseRequest('student_data?on_conflict=user_id', {
      method: 'POST',
      prefer: 'resolution=merge-duplicates',
      body: {
        user_id: userId,
        email: req.studentUser.email,
        lessons,
        tasks,
        mastered_cards: masteredCards,
        pomodoros_today: pomodorosToday,
        usage_date: usageDate,
        usage_count: usageCount,
        pro_code: proCode,
        updated_at: updatedAt
      }
    });

    return res.json({ ok: true, updatedAt });
  } catch (err) {
    console.error('Sync push error:', err.message);
    return res.status(502).json({ error: 'تعذر حفظ النسخة السحابية حالياً.' });
  }
});

// Admin UI route
app.get('/admin', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// SPA fallback
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`MoraJaa server listening on http://localhost:${PORT}`);
});
