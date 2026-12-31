(() => {
  const TOKEN_KEY = 'morajaa_admin_token';
  const $ = (id) => document.getElementById(id);

  let token = sessionStorage.getItem(TOKEN_KEY) || '';
  let allCodes = [];
  let activeFilter = '';

  function showBanner(el, msg, type = 'info') {
    el.textContent = msg;
    el.className = `status-banner show ${type}`;
  }

  function normalizeWa(raw) {
    let digits = String(raw || '').replace(/[^\d]/g, '');
    if (digits.startsWith('00')) digits = digits.slice(2);
    if (digits.startsWith('0') && digits.length === 10) digits = `212${digits.slice(1)}`;
    return digits;
  }

  function formatDate(iso) {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleDateString('ar-MA', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch {
      return iso.slice(0, 10);
    }
  }

  function buildWhatsappUrl(row) {
    const appOrigin = window.location.origin;
    const msg =
      `مرحباً${row.student_name ? ` ${row.student_name}` : ''} 👋\n` +
      `تم تأكيد الدفع بنجاح! هذا هو كود تفعيل "${row.label_ar}" (صالح لجهاز واحد لمدة ${row.days} يوماً):\n\n` +
      `${row.code}\n\n` +
      `افتح التطبيق: ${appOrigin}\n` +
      `ثم ادخل إلى تبويب Pro ← تفعيل الكود وأدخل الرمز أعلاه.`;
    const digits = normalizeWa(row.student_phone);
    return digits
      ? `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
  }

  async function api(url, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;
    const resp = await fetch(url, { ...options, headers });
    const data = await resp.json().catch(() => ({}));
    if (resp.status === 401 && url !== '/api/admin/login') {
      logout();
      throw new Error(data.error || 'انتهت الجلسة، سجّل الدخول مجدداً.');
    }
    if (!resp.ok) throw new Error(data.error || `HTTP ${resp.status}`);
    return data;
  }

  function logout() {
    token = '';
    sessionStorage.removeItem(TOKEN_KEY);
    $('dashView').style.display = 'none';
    $('logoutBtn').style.display = 'none';
    $('loginView').style.display = 'block';
  }

  async function checkConfig() {
    try {
      const cfg = await fetch('/api/admin/config').then((r) => r.json());
      if (cfg.supabaseConfigured && cfg.adminConfigured) {
        $('connStatus').textContent = 'متصل بـ Supabase ✓';
      } else if (!cfg.adminConfigured) {
        $('connStatus').textContent = 'أضف ADMIN_PASSWORD في Render';
      } else {
        $('connStatus').textContent = 'أضف مفاتيح Supabase في Render';
      }
    } catch {
      $('connStatus').textContent = 'تعذر الاتصال بالخادم';
    }
  }

  function statusBadge(status) {
    if (status === 'active') return '<span class="plan-badge badge-active">متاح</span>';
    if (status === 'used') return '<span class="plan-badge badge-used">مفعّل</span>';
    return '<span class="plan-badge badge-revoked">ملغى</span>';
  }

  function renderCodes() {
    const listEl = $('codesList');
    const q = $('searchInput').value.trim().toLowerCase();
    const filtered = allCodes.filter((r) => {
      if (activeFilter && r.status !== activeFilter) return false;
      if (!q) return true;
      return [r.code, r.student_name, r.student_phone, r.note].some((v) => String(v || '').toLowerCase().includes(q));
    });

    if (!filtered.length) {
      listEl.innerHTML = '<p style="margin:0; font-size:0.88rem; color:var(--ink-muted);">لا توجد أكواد مطابقة حالياً.</p>';
      return;
    }

    listEl.innerHTML = '';
    filtered.forEach((r) => {
      const row = document.createElement('div');
      row.className = 'code-row';
      const metaParts = [
        `${r.price_mad} DH (${r.days} يوم)`,
        r.student_name || null,
        r.student_phone || null,
        r.note || null,
        r.status === 'used' ? `تفعيل: ${formatDate(r.used_at)} • ينتهي: ${formatDate(r.expires_at)}` : `أُنشئ: ${formatDate(r.created_at)}`
      ].filter(Boolean);

      row.innerHTML = `
        <div style="min-width:0; flex:1;">
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
            <span class="code-mono">${r.code}</span>
            ${statusBadge(r.status)}
          </div>
          <div style="font-size:0.8rem; color:var(--ink-muted); margin-top:4px; word-break:break-word;">
            ${metaParts.join(' · ')}
          </div>
        </div>
        <div class="row-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-act="copy">نسخ</button>
          <a class="btn btn-secondary btn-sm" href="${buildWhatsappUrl(r)}" target="_blank" rel="noopener noreferrer">واتساب</a>
          ${r.status !== 'revoked'
            ? '<button type="button" class="btn btn-ghost btn-sm" style="color:var(--danger);" data-act="revoke">إلغاء</button>'
            : '<button type="button" class="btn btn-ghost btn-sm" style="color:var(--primary);" data-act="reset">إعادة تفعيل</button>'}
          ${r.status === 'used'
            ? '<button type="button" class="btn btn-ghost btn-sm" data-act="reset" title="إعادة ربط الكود بجهاز جديد">فك الجهاز</button>'
            : ''}
        </div>
      `;

      row.querySelector('[data-act="copy"]').addEventListener('click', async (e) => {
        try {
          await navigator.clipboard.writeText(r.code);
          e.target.textContent = 'نُسخ ✓';
          setTimeout(() => { e.target.textContent = 'نسخ'; }, 1400);
        } catch {}
      });

      row.querySelectorAll('[data-act="revoke"], [data-act="reset"]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const action = btn.dataset.act;
          btn.disabled = true;
          try {
            await api(`/api/admin/codes/${encodeURIComponent(r.code)}`, {
              method: 'PATCH',
              body: JSON.stringify({ action })
            });
            await loadCodes();
          } catch (err) {
            showBanner($('genStatus'), err.message, 'error');
          } finally {
            btn.disabled = false;
          }
        });
      });

      listEl.appendChild(row);
    });
  }

  async function loadCodes() {
    $('setupAlert').className = 'status-banner';
    try {
      const data = await api('/api/admin/codes');
      allCodes = data.codes || [];
      const s = data.summary || {};
      $('stTotal').textContent = s.total ?? 0;
      $('stActive').textContent = s.active ?? 0;
      $('stUsed').textContent = s.used ?? 0;
      $('stRevenue').textContent = `${s.revenueMad ?? 0} DH`;
      renderCodes();
    } catch (err) {
      showBanner($('setupAlert'), err.message, 'error');
    }
  }

  function enterDashboard() {
    $('loginView').style.display = 'none';
    $('dashView').style.display = 'block';
    $('logoutBtn').style.display = 'inline-flex';
    loadCodes();
  }

  // Events
  $('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const banner = $('loginStatus');
    try {
      const data = await api('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({ password: $('adminPassInput').value })
      });
      token = data.token;
      sessionStorage.setItem(TOKEN_KEY, token);
      $('adminPassInput').value = '';
      banner.className = 'status-banner';
      enterDashboard();
    } catch (err) {
      showBanner(banner, err.message, 'error');
    }
  });

  $('logoutBtn').addEventListener('click', logout);
  $('refreshBtn').addEventListener('click', loadCodes);
  $('searchInput').addEventListener('input', renderCodes);

  document.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-filter]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter;
      renderCodes();
    });
  });

  $('genForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('genBtn');
    const banner = $('genStatus');
    banner.className = 'status-banner';
    btn.disabled = true;
    try {
      const data = await api('/api/admin/codes', {
        method: 'POST',
        body: JSON.stringify({
          plan: $('genPlan').value,
          studentName: $('genName').value.trim(),
          studentPhone: $('genPhone').value.trim(),
          note: $('genNote').value.trim()
        })
      });
      const row = data.code;
      $('newCodeText').textContent = row.code;
      $('newCodeWaBtn').href = buildWhatsappUrl(row);
      $('newCodeBox').style.display = 'block';
      $('newCodeCopyBtn').onclick = async () => {
        try {
          await navigator.clipboard.writeText(row.code);
          $('newCodeCopyBtn').textContent = 'تم النسخ ✓';
          setTimeout(() => { $('newCodeCopyBtn').textContent = 'نسخ الكود'; }, 1500);
        } catch {}
      };
      $('genForm').reset();
      await loadCodes();
    } catch (err) {
      showBanner(banner, err.message, 'error');
    } finally {
      btn.disabled = false;
    }
  });

  checkConfig();
  if (token) enterDashboard();
})();
