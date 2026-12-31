(() => {
  const DAILY_FREE_LIMIT = 2;
  const STORAGE_KEY = 'morajaa_state_v1';

  const SAMPLE_LESSONS = [
    {
      id: 'sample-philo-person',
      title: 'الشخص والهوية',
      subject: 'الفلسفة',
      createdAt: '2026-12-30T10:00:00.000Z',
      sourceMode: 'sample',
      summaries: {
        ar: {
          headline: 'إشكال: ما الذي يضمن ثبات هوية الشخص رغم التغيرات الجسدية والنفسية؟',
          keyPoints: [
            'ريني ديكارت: أساس هوية الشخص هو الفكر الواعي (الكوجيطو: أنا أفكر إذن أنا موجود)، لأن الفكر ثابت بينما الجسد يتغير.',
            'جون لوك: الهوية قائمة على الشعور والذاكرة؛ فكلما تذكر الإنسان أفعاله الماضية حافظ على نفس الهوية.',
            'آرثر شوبنهاور: الهوية لا تقوم على الذاكرة ولا الفكر بل على "إرادة الحياة" الثابتة واللاشعورية داخل الإنسان.',
            'خلاصة التركيب: هوية الشخص مركبة ومتحركة تتقاطع فيها الذاكرة والوعي والإرادة والتفاعل مع الغير.'
          ],
          concepts: [
            { term: 'الشخص', def: 'ذات عاقلة وواعية، مسؤولة قانونياً وأخلاقياً عن أفعالها.' },
            { term: 'الهوية', def: 'الصفات الجوهرية الثابتة التي تجعل الشيء مطابقاً لذاته ومختلفاً عن غيره.' },
            { term: 'الكوجيطو', def: 'قضية ديكارت الأساسية: "أنا أفكر إذن أنا موجود".' },
            { term: 'إرادة الحياة', def: 'دافع غريزي عميق يمثل حسب شوبنهاور نواة الذات الإنسانية.' }
          ],
          examTip: 'في التحليل الفلسفي (الوطني)، اعرض موقف ديكارت ثم عارضه بلوك وشوبنهاور، واختم بتركيب يبيّن أن الهوية تبنى عبر الزمن.'
        },
        darija: {
          headline: 'السؤال ديال الدرس: شنو اللي كيخلي "أنا" هي "أنا" وخا كنكبر وكنتبدل؟',
          keyPoints: [
            'ديكارت قال: الهوية ديالك كاينة فـ "العقل والتفكير" حيت الجسم كيتبدل والروح العاقلة كتبقى.',
            'جون لوك قال ليه لا: الفكر بوحدو ما كافيش، خاص "الذاكرة والشعور" باش تعقل شنو درتي البارح واليوم.',
            'شوبنهاور جاب فكرة أخرى: راه حتى الذاكرة كتنسا! اللي ثابت فينا هو "إرادة الحياة" اللي كدفعنا نبقاو عايشين.',
            'الخلاصة باش تضمن النقطة: الهوية ماشي حاجة وحدة، هي خليط بين العقل والذاكرة والإرادة.'
          ],
          concepts: [
            { term: 'الشخص', def: 'إنسان واعي كيتحمل مسؤولية الأفعال ديالو.' },
            { term: 'الهوية', def: 'داكشي اللي كيخليك نتا هو نتا ومختلف على الناس الآخرين.' },
            { term: 'الكوجيطو', def: 'مقولة ديكارت الشهيرة: كنّفكّر إذن أنا كاين.' },
            { term: 'إرادة الحياة', def: 'الرغبة الداخلية اللي كتخليك ديما باغي تكمل حياتك.' }
          ],
          examTip: 'نصيحة للوطني: ما تنساش توظف الكوجيطو ديال ديكارت مع المثال ديال شي واحد نسى ذاكرته باش تناقش جون لوك!'
        },
        fr: {
          headline: 'Problématique : qu’est-ce qui fonde l’identité personnelle à travers le temps ?',
          keyPoints: [
            'Descartes : l’identité repose sur la pensée consciente (Cogito) — substance stable distincte du corps.',
            'John Locke : la conscience et la mémoire relient les actes passés au présent et constituent l’identité.',
            'Schopenhauer : la mémoire peut faillir ; le véritable noyau durable est le vouloir-vivre.',
            'Synthèse : l’identité est une construction dynamique entre conscience, mémoire, volonté et autrui.'
          ],
          concepts: [
            { term: 'Personne', def: 'Sujet conscient, raisonnable et moralement responsable.' },
            { term: 'Identité', def: 'Ce qui demeure identique à soi-même malgré le changement.' },
            { term: 'Cogito', def: '« Je pense, donc je suis » — fondement de la certitude cartésienne.' },
            { term: 'Vouloir-vivre', def: 'Force profonde et constante qui anime l’être humain selon Schopenhauer.' }
          ],
          examTip: 'Pour la dissertation, opposez le dualisme de Descartes à l’empirisme de Locke avant d’ouvrir sur la volonté chez Schopenhauer.'
        }
      },
      flashcards: [
        { front: 'ما أساس هوية الشخص عند ريني ديكارت؟', backAr: 'الفكر الواعي (الكوجيطو) باعتباره جوهراً ثابتاً.', backDarija: 'التفكير والعقل الواعي (أنا أفكر إذن أنا موجود).', backFr: 'La pensée consciente (le Cogito).' },
        { front: 'ماذا أضاف جون لوك لفهم الهوية؟', backAr: 'ربط الهوية بالشعور الحسي والذاكرة التي توحد الماضي بالحاضر.', backDarija: 'قال بلي بلا ذاكرة وشعور ما تبقاش عندك نفس الهوية.', backFr: 'La conscience empirique et la mémoire.' },
        { front: 'لماذا انتقد شوبنهاور فكرة الذاكرة؟', backAr: 'لأن الذاكرة تتعرض للنسيان والمرض والزوال بينما تبقى إرادة الحياة ثابتة.', backDarija: 'حيت بنادم يقدر ينسى ولا يمرض، أما إرادة الحياة كتبقى ديما.', backFr: 'Parce que la mémoire est fragile et périssable, contrairement au vouloir-vivre.' },
        { front: 'ما الفرق بين الشخص والشيء؟', backAr: 'الشخص ذات واعية ومريدة ومسؤولة، أما الشيء فغير عاقل وخاضع للاستعمال.', backDarija: 'الشخص عندو عقل وكرامة ومسؤولية، ماشي بحال الحاجة الجامدة.', backFr: 'La personne possède conscience, dignité et responsabilité.' }
      ],
      qcm: [
        {
          question: 'أي فيلسوف يرى أن "الذاكرة والشعور" هما أساس هوية الشخص؟',
          options: ['ريني ديكارت', 'جون لوك', 'آرثر شوبنهاور', 'إيمانويل كانط'],
          correctIndex: 1,
          explanationAr: 'جون لوك (التجريبية) هو من اعتبر أن الذاكرة والشعور هما ما يربطان الإنسان بماضيه ويضمنان هويته.',
          explanationDarija: 'جون لوك هو صاحب فكرة الذاكرة! ديكارت هضر على العقل، وشوبنهاور هضر على إرادة الحياة.',
          explanationFr: 'C’est John Locke qui fonde l’identité personnelle sur la mémoire et la conscience.'
        },
        {
          question: 'ما هو مفهوم "الكوجيطو" عند ديكارت؟',
          options: ['الرغبة في البقاء', 'الشعور بالألم واللذة', 'أنا أفكر إذن أنا موجود', 'التفاعل مع المجتمع'],
          correctIndex: 2,
          explanationAr: 'الكوجيطو الديكارتي يعني أن مجرد التفكير والشك هو الدليل القاطع على وجود الذات المفكرة.',
          explanationDarija: 'الكوجيطو هو جملة ديكارت المعروفة: "أنا أفكر إذن أنا موجود".',
          explanationFr: 'Le Cogito résume la certitude première : « Je pense, donc je suis ».'
        },
        {
          question: 'بماذا عوّض شوبنهاور الذاكرة كأساس لهوية الشخص؟',
          options: ['بإرادة الحياة', 'بالجسد المادي فقط', 'بالمحيط الأسري', 'بالقانون المدني'],
          correctIndex: 0,
          explanationAr: 'يرى شوبنهاور أن الذاكرة قابلة للزوال، أما "إرادة الحياة" فهي الجوهر الثابت داخل كل إنسان.',
          explanationDarija: 'شوبنهاور قال بلي الأساس الحقيقي هو "إرادة الحياة" حيت هي اللي ما كتزولش.',
          explanationFr: 'Schopenhauer remplace la mémoire fragile par le vouloir-vivre.'
        }
      ]
    },
    {
      id: 'sample-pc-waves',
      title: 'Ondes mécaniques progressives',
      subject: 'الفيزياء والكيمياء',
      createdAt: '2026-12-29T16:00:00.000Z',
      sourceMode: 'sample',
      summaries: {
        ar: {
          headline: 'قوانين انتشار الموجات الميكانيكية وسرعتها والانحراف (Diffraction)',
          keyPoints: [
            'الموجة الميكانيكية هي انتشار تشوه في وسط مادي مرن مع انتقال الطاقة دون انتقال المادة.',
            'سرعة الانتشار: v = d / Δt = λ · N = λ / T (الوحدة: m/s).',
            'تحدث ظاهرة الحيود (Diffraction) عند مرور الموجة بفتحة عرضها a ≤ λ، وتحتفظ الموجة بنفس السرعة والتردد.',
            'التأخر الزمني بين نقطتين M و S يساوي τ = SM / v.'
          ],
          concepts: [
            { term: 'λ (طول الموجة)', def: 'المسافة التي تقطعها الموجة خلال دور واحد T (λ = v · T).' },
            { term: 'v (السرعة)', def: 'تتعلق بخاصيات وسط الانتشار فقط ولا تعتمد على التردد.' },
            { term: 'τ (التأخر الزمني)', def: 'المدة الزمنية بين اهتزاز المنبع S واهتزاز النقطة M.' }
          ],
          examTip: 'حافظ على تحويل الوحدات دائماً: حوّل ms إلى s (×10⁻³) و cm أو mm إلى m قبل حساب v أو λ.'
        },
        darija: {
          headline: 'باختصار فـ الفيزيك: كيفاش كتحسب سرعة الموجة وكتجاوب على التمارين',
          keyPoints: [
            'الموجة كتنقل "الطاقة" بوحدها، المادة كتبقى فبلاصتها (بحال ملي كتهز الحبل).',
            'العلاقة الذهبية: v = d / Δt = λ × N. احفظها مزيان!',
            'ظاهرة الحيود (Diffraction) كتوقع ملي كيكون عرض الفتحة a صغر ولا قد λ (a ≤ λ).',
            'ملاحظة مهمة بزاف: السرعة v كتبدل غير ملي كيتبدل الوسط (الماء، الهواء...).'
          ],
          concepts: [
            { term: 'λ (Lambda)', def: 'المسافة بين قمتين متتاليتين للموجة، وحدتها المتر.' },
            { term: 'τ (Tau)', def: 'شحال ديال الوقت خاص باش توصل الموجة من S لـ M.' },
            { term: 'الحيود', def: 'الموجة كتغير الشكل ديالها وكتنتشر فـ جميع الاتجاهات ملي كتدوز من فتحة ضيقة.' }
          ],
          examTip: 'ديما رد البال للوحدات فـ الوطني! بزاف ديال النقط كيمشيو غير حيت نسا التلميذ يحول mm ولا ms.'
        },
        fr: {
          headline: 'Relation fondamentale, célérité et phénomène de diffraction',
          keyPoints: [
            'Une onde mécanique transporte de l’énergie sans transport global de matière.',
            'Célérité : v = d / Δt = λ · N = λ / T (en m·s⁻¹).',
            'Condition de diffraction : a ≤ λ ; la célérité v, la fréquence N et λ restent inchangées.',
            'Retard temporel entre S et M : τ = SM / v.'
          ],
          concepts: [
            { term: 'λ (Longueur d’onde)', def: 'Distance parcourue par l’onde pendant une période T.' },
            { term: 'Célérité v', def: 'Dépend uniquement des propriétés du milieu de propagation.' },
            { term: 'Retard τ', def: 'Durée nécessaire à la perturbation pour aller de S à M.' }
          ],
          examTip: 'Convertissez systématiquement cm, mm et ms en unités SI (m et s) avant tout calcul.'
        }
      },
      flashcards: [
        { front: 'ما هي علاقة سرعة الموجة v بطول الموجة λ والتردد N؟', backAr: 'v = λ · N (أو v = λ / T).', backDarija: 'v كتساوي λ مضروبة فـ التردد N.', backFr: 'v = λ · N = λ / T.' },
        { front: 'هل تنقل الموجة الميكانيكية المادة؟', backAr: 'لا، تنقل الطاقة فقط دون انتقال إجمالي للمادة.', backDarija: 'لا! كتنقل غير الطاقة بوحدها.', backFr: 'Non, uniquement de l’énergie.' },
        { front: 'ما هو شرط حدوث الحيود (Diffraction)؟', backAr: 'أن يكون عرض الفتحة a أصغر من أو يساوي λ (a ≤ λ).', backDarija: 'خاص الفتحة a تكون صغر من ولا كتساوي λ.', backFr: 'a ≤ λ (largeur de fente inférieure ou égale à λ).' }
      ],
      qcm: [
        {
          question: 'إذا كانت λ = 2 cm والتردد N = 50 Hz، كم تساوي سرعة الموجة v؟',
          options: ['100 m/s', '1 m/s', '25 m/s', '0.5 m/s'],
          correctIndex: 1,
          explanationAr: 'أولاً نحوّل 2 cm إلى متر فتصبح 0.02 m، ثم نضرب: v = 0.02 × 50 = 1 m/s.',
          explanationDarija: 'خاصك ضروري تحوّل 2 cm لـ 0.02 m! من بعد 0.02 × 50 = 1 m/s. إلا ما حولتيش غتخرج لك 100 وهاداك خطأ فخ!',
          explanationFr: 'Conversion obligatoire : λ = 0,02 m, donc v = 0,02 × 50 = 1 m/s.'
        },
        {
          question: 'عند حدوث ظاهرة الحيود، أي مقدار يتغير؟',
          options: ['السرعة v', 'التردد N', 'اتجاه وشكل الانتشار', 'طول الموجة λ'],
          correctIndex: 2,
          explanationAr: 'خلال الحيود تبقى السرعة والتردد وطول الموجة ثابتة لأن الوسط لم يتغير، ويتغير فقط شكل واتجاه الانتشار.',
          explanationDarija: 'فـ الحيود، v و N و λ ما كيتبدلوش حيت الوسط هو نفسو، غير الشكل ديال الموجة اللي كيتبدل.',
          explanationFr: 'Seule la géométrie/direction de propagation change ; v, N et λ restent constants.'
        }
      ]
    },
    {
      id: 'sample-eco-monetary',
      title: 'السياسة النقدية (بنك المغرب)',
      subject: 'الاقتصاد والتسيير',
      createdAt: '2026-12-28T11:30:00.000Z',
      sourceMode: 'sample',
      summaries: {
        ar: {
          headline: 'أدوات السياسة النقدية وأهدافها في التحكم في التضخم والكتلة النقدية',
          keyPoints: [
            'يتولى بنك المغرب (Bank Al-Maghrib) تنفيذ السياسة النقدية للحفاظ على استقرار الأسعار.',
            'سعر الفائدة الرئيسي (Taux directeur): رفعه يحدّ من القروض والتضخم، وخفضه ينعش الاستثمار.',
            'الاحتياطي الإجباري (Réserve obligatoire): نسبة من ودائع الأبناك توضع لدى البنك المركزي.',
            'السياسة التوسعية تنعش النمو الاقتصادي بينما السياسة الانكماشية تحارب التضخم.'
          ],
          concepts: [
            { term: 'التضخم (Inflation)', def: 'ارتفاع عام ومستمر في المستوى العام للأسعار وتراجع القدرة الشرائية.' },
            { term: 'سعر الفائدة الرئيسي', def: 'النسبة التي يقرض بها بنك المغرب الأبناك التجارية.' },
            { term: 'الكتلة النقدية (M3)', def: 'مجموع وسائل الأداء المتداولة في الاقتصاد الوطني.' }
          ],
          examTip: 'في أسئلة تحليل الوثائق الاقتصادية، اربط دائماً بين قرار بنك المغرب (رفع/خفض الفائدة) وتأثيره على القروض والاستهلاك والتضخم.'
        },
        darija: {
          headline: 'الاقتصاد بالدارجة: كيفاش بنك المغرب كيتحكم فـ الغلاء والقروض؟',
          keyPoints: [
            'بنك المغرب هو المسؤول على استقرار الأسعار فـ البلاد ومحاربة التضخم.',
            'ملي كيكون الغلاء بزاف (تضخم)، كيرفع سعر الفائدة الرئيسي باش القروض تغلى والطلب ينقص.',
            'ملي كيكون الاقتصاد راكد، كينقّص الفائدة باش الشركات والناس يتسلفو ويستثمرو.',
            'الاحتياطي الإجباري هو واحد النسبة من فلوس الكليان اللي الأبناك ملزمة تخبيها عند بنك المغرب.'
          ],
          concepts: [
            { term: 'التضخم', def: 'ملي كيزيد ثمن المواد الأساسية وكتضعاف القدرة الشرائية.' },
            { term: 'Taux directeur', def: 'الثمن ديال الفلوس اللي كيسلفها بنك المغرب للأبناك الأخرى.' },
            { term: 'الكتلة النقدية M3', def: 'مجموع الفلوس اللي دايرة فـ الاقتصاد المغربي.' }
          ],
          examTip: 'فـ الامتحان، ديما رسم هاد السلسلة: رفع الفائدة → قروض أقل → استهلاك أقل → انخفاض التضخم.'
        },
        fr: {
          headline: 'Objectifs et instruments de la politique monétaire (Bank Al-Maghrib)',
          keyPoints: [
            'Objectif principal : garantir la stabilité des prix et maîtriser l’inflation.',
            'Taux directeur : une hausse freine le crédit et l’inflation ; une baisse relance l’investissement.',
            'Réserve obligatoire : part des dépôts bloquée par les banques auprès de BAM.',
            'Politique expansive (relance) vs politique restrictive (désinflation).'
          ],
          concepts: [
            { term: 'Inflation', def: 'Hausse générale et durable du niveau des prix.' },
            { term: 'Taux directeur', def: 'Taux auquel la banque centrale refinance les banques commerciales.' },
            { term: 'Masse monétaire (M3)', def: 'Ensemble des liquidités en circulation dans l’économie.' }
          ],
          examTip: 'En étude de document, montrez toujours la chaîne de transmission : taux directeur → crédit → demande → inflation.'
        }
      },
      flashcards: [
        { front: 'ما هو الهدف الرئيسي لبنك المغرب في السياسة النقدية؟', backAr: 'ضمان استقرار الأسعار ومحاربة التضخم.', backDarija: 'يخلي الأسعار مستقرة ويحبس الغلاء.', backFr: 'La stabilité des prix.' },
        { front: 'ماذا يحدث عند رفع سعر الفائدة الرئيسي؟', backAr: 'ترتفع كلفة القروض فينخفض الطلب والكتلة النقدية ويتراجع التضخم.', backDarija: 'القروض كتغلى، الناس كتنقص من الكريدي والغلاء كيهبط.', backFr: 'Le crédit devient plus cher, ce qui freine la demande et l’inflation.' }
      ],
      qcm: [
        {
          question: 'لمحاربة التضخم المرتفع، أي قرار غالباً ما يتخذه البنك المركزي؟',
          options: ['خفض سعر الفائدة الرئيسي', 'رفع سعر الفائدة الرئيسي', 'إلغاء الاحتياطي الإجباري', 'طباعة كميات كبيرة من النقود'],
          correctIndex: 1,
          explanationAr: 'رفع سعر الفائدة الرئيسي يقلص حجم القروض والاستهلاك فيساعد على كبح ارتفاع الأسعار.',
          explanationDarija: 'باش يبرد الغلاء خاصو يرفع الفائدة! أما الخفض والطباعة كيزيدو يطلعو الأسعار.',
          explanationFr: 'La hausse du taux directeur freine le crédit et refroidit la demande globale.'
        }
      ]
    }
  ];

  const todayKey = () => new Date().toISOString().slice(0, 10);

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && Array.isArray(saved.lessons)) return saved;
    } catch {}
    return {
      lessons: SAMPLE_LESSONS,
      tasks: [
        { id: 't1', title: 'مراجعة ملخص الشخص والهوية + QCM', date: '2027-01-03', done: false },
        { id: 't2', title: 'تمارين سرعة الموجات الميكانيكية (الفيزياء)', date: '2027-01-04', done: false },
        { id: 't3', title: 'حفظ بطاقات السياسة النقدية', date: '2027-01-05', done: true }
      ],
      masteredCards: [],
      usage: { date: todayKey(), count: 0 },
      pro: { active: false, plan: 'free', labelAr: 'مجاني', expiresAt: null },
      pomodorosToday: 0
    };
  }

  let state = loadState();
  if (state.usage.date !== todayKey()) {
    state.usage = { date: todayKey(), count: 0 };
  }

  let syncTimer = null;
  let authSession = null;
  function saveState({ skipSync = false } = {}) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    updateChrome();
    if (!skipSync && authSession?.accessToken) {
      scheduleCloudSync();
    }
  }

  // Current study UI state
  let currentLessonId = state.lessons[0]?.id || null;
  let currentLang = 'ar';
  let currentTab = 'summary';
  let fcIndex = 0;
  let qcmState = { index: 0, answered: false, selected: null, score: 0, finished: false };

  // Timer state
  let timerConfig = { focus: 25, rest: 5 };
  let timerPhase = 'focus';
  let timerRemaining = 25 * 60;
  let timerInterval = null;

  // Helpers
  const $ = (id) => document.getElementById(id);

  function showBanner(el, msg, type = 'info') {
    el.textContent = msg;
    el.className = `status-banner show ${type}`;
  }

  function openUpgradeModal(reason) {
    if (reason) $('upgradeModalDesc').textContent = reason;
    $('upgradeModal').classList.add('open');
  }

  function switchView(viewName) {
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    const target = $(`view-${viewName}`);
    if (target) target.classList.add('active');

    document.querySelectorAll('.nav-btn, .mobile-nav button').forEach((b) => {
      b.classList.toggle('active', b.dataset.view === viewName);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateChrome() {
    const isPro = Boolean(state.pro?.active);
    const remaining = Math.max(0, DAILY_FREE_LIMIT - state.usage.count);

    $('statLessons').textContent = state.lessons.length;
    $('statMastered').textContent = state.masteredCards.length;
    $('statPomodoros').textContent = state.pomodorosToday;
    $('pomoDoneCount').textContent = state.pomodorosToday;

    const quotaCard = $('quotaCard');
    const badge = $('planBadge');
    if (isPro) {
      quotaCard.classList.add('is-pro');
      badge.className = 'plan-badge pro';
      badge.textContent = 'Pro';
      $('quotaFill').style.width = '100%';
      $('quotaFill').style.background = 'var(--amber)';
      $('quotaMeta').textContent = `${state.pro.labelAr || 'عضوية Pro مفعّلة'} — غير محدود`;
      $('sidebarUpgradeBtn').textContent = 'إدارة باقة Pro';
      $('mobilePlanBtn').textContent = 'عضوية Pro ★';
    } else {
      quotaCard.classList.remove('is-pro');
      badge.className = 'plan-badge';
      badge.textContent = 'مجاني';
      $('quotaFill').style.width = `${(state.usage.count / DAILY_FREE_LIMIT) * 100}%`;
      $('quotaFill').style.background = 'var(--primary)';
      $('quotaMeta').textContent = `متبقي ${remaining} من ${DAILY_FREE_LIMIT} ملخصات اليوم`;
      $('sidebarUpgradeBtn').textContent = 'ترقية إلى Pro (35 DH)';
      $('mobilePlanBtn').textContent = 'الخطة المجانية';
    }

    // Toggle AdMob banners
    document.querySelectorAll('.ad-banner').forEach((ad) => {
      ad.classList.toggle('hidden', isPro);
    });
  }

  function renderLessons() {
    const renderCard = (lesson) => {
      const card = document.createElement('article');
      card.className = 'lesson-card';
      card.innerHTML = `
        <span class="subject-chip">${lesson.subject}</span>
        <h3>${lesson.title}</h3>
        <p>${lesson.summaries?.ar?.headline || 'ملخص تفاعلي جاهز للمراجعة'}</p>
        <div class="lesson-card-meta">
          <span>${lesson.flashcards?.length || 0} بطاقات · ${lesson.qcm?.length || 0} QCM</span>
          <span>افتح ←</span>
        </div>
      `;
      card.addEventListener('click', () => openLesson(lesson.id));
      return card;
    };

    const grid = $('lessonsGrid');
    const homeGrid = $('homeLessonsGrid');
    grid.innerHTML = '';
    homeGrid.innerHTML = '';
    state.lessons.forEach((l) => grid.appendChild(renderCard(l)));
    state.lessons.slice(0, 3).forEach((l) => homeGrid.appendChild(renderCard(l)));
  }

  function openLesson(id) {
    currentLessonId = id;
    currentTab = 'summary';
    fcIndex = 0;
    qcmState = { index: 0, answered: false, selected: null, score: 0, finished: false };
    renderStudyView();
    switchView('study');
  }

  function getLesson() {
    return state.lessons.find((l) => l.id === currentLessonId) || state.lessons[0];
  }

  function renderStudyView() {
    const lesson = getLesson();
    if (!lesson) return;
    const isFr = currentLang === 'fr';
    const summary = lesson.summaries?.[currentLang] || lesson.summaries?.ar;

    $('studySubject').textContent = lesson.subject;
    $('studyTitle').textContent = lesson.title;
    $('studyHeadline').textContent = summary.headline || '';
    $('studyHeadline').dir = isFr ? 'ltr' : 'rtl';

    // Update segmented lang buttons
    document.querySelectorAll('.segmented button[data-lang]').forEach((b) => {
      b.classList.toggle('active', b.dataset.lang === currentLang);
    });
    document.querySelectorAll('.mode-tab').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === currentTab);
    });

    $('tab-summary').style.display = currentTab === 'summary' ? 'block' : 'none';
    $('tab-flashcards').style.display = currentTab === 'flashcards' ? 'block' : 'none';
    $('tab-qcm').style.display = currentTab === 'qcm' ? 'block' : 'none';

    // Summary
    const ptsEl = $('summaryPoints');
    ptsEl.innerHTML = '';
    ptsEl.dir = isFr ? 'ltr' : 'rtl';
    (summary.keyPoints || []).forEach((pt) => {
      const li = document.createElement('li');
      li.textContent = pt;
      ptsEl.appendChild(li);
    });

    const conceptsEl = $('summaryConcepts');
    conceptsEl.innerHTML = '';
    conceptsEl.dir = isFr ? 'ltr' : 'rtl';
    (summary.concepts || []).forEach((c) => {
      const div = document.createElement('div');
      div.className = 'concept-item';
      div.innerHTML = `<strong>${c.term}</strong><span>${c.def}</span>`;
      conceptsEl.appendChild(div);
    });

    const tipEl = $('summaryTip');
    tipEl.dir = isFr ? 'ltr' : 'rtl';
    tipEl.textContent = summary.examTip ? `💡 ${summary.examTip}` : '';

    // Flashcards
    renderFlashcard(lesson);

    // QCM
    renderQcm(lesson);
  }

  function renderFlashcard(lesson) {
    const cards = lesson.flashcards || [];
    if (!cards.length) return;
    fcIndex = (fcIndex + cards.length) % cards.length;
    const card = cards[fcIndex];
    const cardKey = `${lesson.id}:${fcIndex}`;
    const mastered = state.masteredCards.includes(cardKey);

    $('flashcardEl').classList.remove('flipped');
    $('fcCounter').textContent = `بطاقة ${fcIndex + 1} / ${cards.length}${mastered ? ' • متقنة ✓' : ''}`;
    $('fcFront').textContent = card.front;
    $('fcBack').textContent =
      currentLang === 'fr' ? (card.backFr || card.backAr)
      : currentLang === 'darija' ? (card.backDarija || card.backAr)
      : card.backAr;
    $('fcBack').dir = currentLang === 'fr' ? 'ltr' : 'rtl';
  }

  function renderQcm(lesson) {
    const items = lesson.qcm || [];
    const container = $('qcmContainer');
    if (!items.length) {
      container.innerHTML = '<p>لا توجد أسئلة QCM لهذا الدرس حالياً.</p>';
      return;
    }

    if (qcmState.finished) {
      const pct = Math.round((qcmState.score / items.length) * 100);
      container.innerHTML = `
        <div style="text-align:center; padding:18px 0;">
          <div style="font-size:2.4rem; font-weight:800; color:var(--primary);">${pct}%</div>
          <h3 style="margin:6px 0;">نتيجتك: ${qcmState.score} من ${items.length}</h3>
          <p style="color:var(--ink-muted); font-size:0.9rem; margin:0 0 18px;">
            ${pct >= 70 ? 'أداء رائع! راك واجد مزيان للامتحان.' : 'راجع الملخص والبطاقات وحاول مرة أخرى باش تثبّت المعلومات.'}
          </p>
          <button id="qcmRetryBtn" class="btn btn-primary">إعادة الاختبار</button>
        </div>
      `;
      $('qcmRetryBtn').addEventListener('click', () => {
        qcmState = { index: 0, answered: false, selected: null, score: 0, finished: false };
        renderQcm(lesson);
      });
      return;
    }

    const q = items[qcmState.index];
    const expl = currentLang === 'fr' ? (q.explanationFr || q.explanationAr)
      : currentLang === 'darija' ? (q.explanationDarija || q.explanationAr)
      : q.explanationAr;

    container.innerHTML = `
      <div class="qcm-progress">
        <span>السؤال ${qcmState.index + 1} من ${items.length}</span>
        <span>النقاط: ${qcmState.score}</span>
      </div>
      <h3 class="qcm-question">${q.question}</h3>
      <div class="qcm-options" id="qcmOpts"></div>
      <div id="qcmFeedback"></div>
    `;

    const optsWrap = $('qcmOpts');
    q.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'qcm-option';
      if (qcmState.answered) {
        btn.disabled = true;
        if (i === q.correctIndex) btn.classList.add('correct');
        else if (i === qcmState.selected) btn.classList.add('wrong');
      }
      btn.innerHTML = `<strong>${String.fromCharCode(65 + i)}.</strong> <span>${opt}</span>`;
      btn.addEventListener('click', () => {
        if (qcmState.answered) return;
        qcmState.answered = true;
        qcmState.selected = i;
        if (i === q.correctIndex) qcmState.score += 1;
        renderQcm(lesson);
      });
      optsWrap.appendChild(btn);
    });

    if (qcmState.answered) {
      const isRight = qcmState.selected === q.correctIndex;
      const fb = $('qcmFeedback');
      fb.innerHTML = `
        <div class="qcm-explanation ${isRight ? 'correct' : 'wrong'}" dir="${currentLang === 'fr' ? 'ltr' : 'rtl'}">
          <strong>${isRight ? '✓ إجابة صحيحة!' : '✗ إجابة غير صحيحة — إليك الشرح:'}</strong>
          <div style="margin-top:4px;">${expl}</div>
        </div>
        <div style="margin-top:14px; text-align:left;">
          <button id="qcmNextBtn" class="btn btn-primary btn-sm">
            ${qcmState.index + 1 < items.length ? 'السؤال التالي ←' : 'عرض النتيجة النهائية'}
          </button>
        </div>
      `;
      $('qcmNextBtn').addEventListener('click', () => {
        if (qcmState.index + 1 < items.length) {
          qcmState.index += 1;
          qcmState.answered = false;
          qcmState.selected = null;
        } else {
          qcmState.finished = true;
        }
        renderQcm(lesson);
      });
    }
  }

  // Tasks / Revision Schedule
  function renderTasks() {
    const list = $('taskList');
    list.innerHTML = '';
    if (!state.tasks.length) {
      list.innerHTML = '<p style="color:var(--ink-muted); font-size:0.88rem;">لا توجد مهام بعد. أضف أول مهمة مراجعة بالأعلى.</p>';
      return;
    }
    state.tasks.forEach((t) => {
      const row = document.createElement('div');
      row.className = `task-item ${t.done ? 'done' : ''}`;
      row.innerHTML = `
        <input type="checkbox" ${t.done ? 'checked' : ''} aria-label="تحديد كمكتمل" />
        <span class="task-title">${t.title}</span>
        <span class="task-meta">${t.date || ''}</span>
        <button type="button" class="btn btn-ghost btn-sm" aria-label="حذف">✕</button>
      `;
      row.querySelector('input').addEventListener('change', (e) => {
        t.done = e.target.checked;
        saveState();
        renderTasks();
      });
      row.querySelector('button').addEventListener('click', () => {
        state.tasks = state.tasks.filter((x) => x.id !== t.id);
        saveState();
        renderTasks();
      });
      list.appendChild(row);
    });
  }

  // Pomodoro Timer
  const CIRCUMFERENCE = 2 * Math.PI * 92;
  function updateTimerUI() {
    const m = Math.floor(timerRemaining / 60);
    const s = timerRemaining % 60;
    $('timerDigits').textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    $('timerPhase').textContent = timerPhase === 'focus' ? 'وقت التركيز' : 'استراحة قصيرة';
    const total = (timerPhase === 'focus' ? timerConfig.focus : timerConfig.rest) * 60;
    const progress = total ? (total - timerRemaining) / total : 0;
    const circle = $('timerCircle');
    circle.style.strokeDasharray = `${CIRCUMFERENCE}`;
    circle.style.strokeDashoffset = `${CIRCUMFERENCE * progress}`;
    circle.style.stroke = timerPhase === 'focus' ? 'var(--primary)' : 'var(--amber)';
  }

  function playChime() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.7);
    } catch {}
  }

  // Bind Event Listeners
  document.querySelectorAll('.nav-btn, .mobile-nav button').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });
  document.querySelectorAll('[data-goto]').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.goto));
  });
  $('sidebarUpgradeBtn').addEventListener('click', () => switchView('pricing'));
  $('mobilePlanBtn').addEventListener('click', () => switchView('pricing'));
  $('closeModalBtn').addEventListener('click', () => $('upgradeModal').classList.remove('open'));
  $('modalGoPricingBtn').addEventListener('click', () => {
    $('upgradeModal').classList.remove('open');
    switchView('pricing');
  });

  // PDF Upload
  $('pdfInput').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const banner = $('uploadStatus');
    showBanner(banner, `جارٍ استخراج النص من ${file.name}...`, 'info');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const resp = await fetch('/api/extract-pdf', { method: 'POST', body: fd });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'تعذر قراءة الملف');
      $('lessonText').value = data.text;
      if (!$('lessonTitle').value) $('lessonTitle').value = file.name.replace(/\.pdf$/i, '');
      showBanner(banner, `تم استخراج النص من ${data.pages} صفحة بنجاح (${data.charCount} حرف). اضغط "تلخيص" للمتابعة.`, 'success');
    } catch (err) {
      showBanner(banner, err.message, 'error');
    }
    e.target.value = '';
  });

  // Multi-page Notebook Photo Upload -> Cloud Vision OCR (/api/ocr-image) with Tesseract.js fallback
  async function runBrowserOcrFallback(files, banner) {
    if (!window.Tesseract) {
      showBanner(banner, 'جارٍ تحميل القارئ الضوئي المحلي في المتصفح...', 'info');
      await new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
        s.onload = resolve;
        s.onerror = () => reject(new Error('تعذر تحميل القارئ الضوئي المحلي.'));
        document.head.appendChild(s);
      });
    }
    const extracted = [];
    for (let i = 0; i < files.length; i += 1) {
      showBanner(banner, `جارٍ قراءة الصفحة ${i + 1} من ${files.length} محلياً...`, 'info');
      const { data } = await window.Tesseract.recognize(files[i], 'ara+fra');
      const txt = (data?.text || '').trim();
      if (txt) extracted.push(files.length > 1 ? `--- صفحة ${i + 1} ---\n${txt}` : txt);
    }
    return extracted.join('\n\n');
  }

  $('photoInput').addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []).slice(0, 5);
    if (!files.length) return;
    const banner = $('uploadStatus');
    const strip = $('photoPreviewStrip');

    // Render thumbnail previews
    strip.innerHTML = '';
    files.forEach((f) => {
      const img = document.createElement('img');
      img.className = 'photo-thumb';
      img.alt = f.name;
      img.src = URL.createObjectURL(f);
      strip.appendChild(img);
    });
    strip.style.display = 'flex';

    if (!$('lessonTitle').value) {
      $('lessonTitle').value = files[0].name.replace(/\.[^.]+$/, '') || 'صفحة من الدفتر';
    }

    showBanner(banner, `جارٍ استخراج النص والمعادلات من ${files.length} ${files.length > 1 ? 'صفحات' : 'صفحة'}...`, 'info');
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append('files', f));
      const resp = await fetch('/api/ocr-image', { method: 'POST', body: fd });
      const data = await resp.json();

      if (resp.ok && data.text) {
        $('lessonText').value = data.text;
        showBanner(banner, `تمت قراءة ${data.pages} ${data.pages > 1 ? 'صفحات' : 'صفحة'} بدقة (${data.charCount} حرف). راجع النص ثم اضغط "تلخيص".`, 'success');
      } else if (data?.needsApiKey) {
        // Fallback smoothly to in-browser OCR
        try {
          const localText = await runBrowserOcrFallback(files, banner);
          if (localText) {
            $('lessonText').value = localText;
            showBanner(banner, 'تمت قراءة الصورة محلياً داخل المتصفح. راجع النص (خاصة خط اليد) ثم اضغط "تلخيص".', 'success');
          } else {
            showBanner(banner, 'لم يُعثر على نص واضح بالمحرك المحلي. لنتائج أدق مع خط اليد والمعادلات، فعّل القارئ السحابي.', 'error');
          }
        } catch {
          showBanner(banner, data.error, 'info');
        }
      } else {
        throw new Error(data.error || 'تعذر قراءة الصور');
      }
    } catch (err) {
      showBanner(banner, err.message, 'error');
    }
    e.target.value = '';
  });

  // Summarize Form Submit
  $('summarizeForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const banner = $('uploadStatus');

    if (!state.pro?.active && state.usage.count >= DAILY_FREE_LIMIT) {
      openUpgradeModal(`لقد استنفدت حدك المجاني اليوم (${DAILY_FREE_LIMIT} ملخصات). قم بالترقية إلى Pro لملخصات غير محدودة أو استخدم كود التجربة MORAJA-PRO-DEMO.`);
      return;
    }

    const title = $('lessonTitle').value.trim();
    const subject = $('lessonSubject').value;
    const text = $('lessonText').value.trim();
    if (text.length < 20) {
      showBanner(banner, 'يرجى إدخال فقرة قصيرة على الأقل (20 حرفاً أو أكثر) لتوليد الملخص والبطاقات.', 'error');
      return;
    }

    const btn = $('generateBtn');
    btn.disabled = true;
    showBanner(banner, 'جارٍ تحليل الدرس وتوليد الملخصات وبطاقات المراجعة و QCM...', 'info');
    try {
      const resp = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, subject, text })
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'حدث خطأ');
      state.lessons.unshift(data.lesson);
      if (!state.pro?.active) state.usage.count += 1;
      currentLang = $('defaultLangSelect').value;
      saveState();
      renderLessons();
      $('summarizeForm').reset();
      $('photoPreviewStrip').innerHTML = '';
      $('photoPreviewStrip').style.display = 'none';
      banner.className = 'status-banner';
      openLesson(data.lesson.id);
    } catch (err) {
      showBanner(banner, err.message, 'error');
    } finally {
      btn.disabled = false;
    }
  });

  // Study controls
  document.querySelectorAll('.segmented button[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentLang = btn.dataset.lang;
      renderStudyView();
    });
  });
  document.querySelectorAll('.mode-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentTab = btn.dataset.tab;
      renderStudyView();
    });
  });

  $('exportPdfBtn').addEventListener('click', () => {
    if (!state.pro?.active) {
      openUpgradeModal('تحميل الملخصات بصيغة PDF ميزة خاصة بنسخة Pro (35 درهم/شهر أو 99 درهم/3 أشهر). يمكنك تفعيل الكود التجريبي MORAJA-PRO-DEMO لتجربتها فوراً!');
      return;
    }
    window.print();
  });

  // Flashcards controls
  $('flashcardEl').addEventListener('click', () => $('flashcardEl').classList.toggle('flipped'));
  $('fcPrevBtn').addEventListener('click', () => { fcIndex -= 1; renderFlashcard(getLesson()); });
  $('fcNextBtn').addEventListener('click', () => { fcIndex += 1; renderFlashcard(getLesson()); });
  $('fcMasterBtn').addEventListener('click', () => {
    const key = `${getLesson().id}:${fcIndex}`;
    if (!state.masteredCards.includes(key)) state.masteredCards.push(key);
    fcIndex += 1;
    saveState();
    renderFlashcard(getLesson());
  });
  $('fcReviewBtn').addEventListener('click', () => {
    const key = `${getLesson().id}:${fcIndex}`;
    state.masteredCards = state.masteredCards.filter((k) => k !== key);
    fcIndex += 1;
    saveState();
    renderFlashcard(getLesson());
  });

  // Planner / Tasks
  $('taskForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = $('taskTitle').value.trim();
    if (!title) return;
    state.tasks.unshift({ id: `t-${Date.now()}`, title, date: $('taskDate').value, done: false });
    $('taskForm').reset();
    saveState();
    renderTasks();
  });

  // Pomodoro buttons
  document.querySelectorAll('[data-pomo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-pomo]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const [f, r] = btn.dataset.pomo.split('-').map(Number);
      timerConfig = { focus: f, rest: r };
      clearInterval(timerInterval);
      timerInterval = null;
      timerPhase = 'focus';
      timerRemaining = f * 60;
      $('timerToggleBtn').textContent = 'ابدأ الجلسة';
      updateTimerUI();
    });
  });

  $('timerToggleBtn').addEventListener('click', () => {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
      $('timerToggleBtn').textContent = 'متابعة';
      return;
    }
    $('timerToggleBtn').textContent = 'إيقاف مؤقت';
    timerInterval = setInterval(() => {
      timerRemaining -= 1;
      if (timerRemaining <= 0) {
        playChime();
        if (timerPhase === 'focus') {
          state.pomodorosToday += 1;
          saveState();
          timerPhase = 'rest';
          timerRemaining = timerConfig.rest * 60;
        } else {
          timerPhase = 'focus';
          timerRemaining = timerConfig.focus * 60;
        }
      }
      updateTimerUI();
    }, 1000);
  });

  $('timerResetBtn').addEventListener('click', () => {
    clearInterval(timerInterval);
    timerInterval = null;
    timerPhase = 'focus';
    timerRemaining = timerConfig.focus * 60;
    $('timerToggleBtn').textContent = 'ابدأ الجلسة';
    updateTimerUI();
  });

  // Payment tabs
  document.querySelectorAll('[data-pay]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-pay]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      ['redeem', 'cih', 'cashplus', 'play'].forEach((k) => {
        $(`pay-${k}`).style.display = k === btn.dataset.pay ? 'block' : 'none';
      });
    });
  });

  const PLAN_META = {
    exam_pack: { name: 'عرض الامتحانات (3 أشهر)', price: '99 درهم', demoCode: 'BAC-2027-PACK', btnLabel: 'اختر عرض الامتحانات' },
    monthly: { name: 'Pro شهري', price: '35 درهم', demoCode: 'MORAJA-PRO-DEMO', btnLabel: 'اختر الباقة الشهرية' }
  };
  let selectedPlan = 'exam_pack';
  let appConfig = { demoCodesEnabled: true, payment: {} };

  function updateWhatsappLinks() {
    const pay = appConfig.payment || {};
    const waDigits = normalizeWhatsappDigits(pay.whatsappPhone || pay.cashPlusPhone);
    if (!waDigits) return;
    const meta = PLAN_META[selectedPlan] || PLAN_META.exam_pack;
    const msgCih = encodeURIComponent(`السلام عليكم، قمت بتحويل CIH Bank بمبلغ ${meta.price} لتفعيل "${meta.name}" في تطبيق مُراجِع. ها هي صورة الوصل:`);
    const msgCp = encodeURIComponent(`السلام عليكم، أرسلت مبلغ ${meta.price} عبر Cash Plus لتفعيل "${meta.name}" في تطبيق مُراجِع. ها هو رمز العملية:`);
    $('cihWhatsappLink').href = `https://wa.me/${waDigits}?text=${msgCih}`;
    $('cihWhatsappWrap').style.display = 'block';
    $('cashPlusWhatsappLink').href = `https://wa.me/${waDigits}?text=${msgCp}`;
    $('cashPlusWhatsappWrap').style.display = 'block';
  }

  function selectPlan(planKey, { scroll = false, openPayTab = false } = {}) {
    const meta = PLAN_META[planKey] ? PLAN_META[planKey] : PLAN_META.exam_pack;
    selectedPlan = PLAN_META[planKey] ? planKey : 'exam_pack';

    document.querySelectorAll('[data-plan-card]').forEach((card) => {
      card.classList.toggle('featured', card.dataset.planCard === selectedPlan);
    });
    document.querySelectorAll('[data-select-plan]').forEach((btn) => {
      const key = btn.dataset.selectPlan;
      const isSelected = key === selectedPlan;
      btn.classList.toggle('btn-primary', isSelected);
      btn.classList.toggle('btn-secondary', !isSelected);
      btn.textContent = isSelected ? 'مختارة ✓ — أكمل الدفع بالأسفل' : PLAN_META[key].btnLabel;
    });

    $('selectedPlanName').textContent = meta.name;
    $('selectedPlanPrice').textContent = meta.price;
    $('cihIntro').innerHTML = `حوّل مبلغ <strong>${meta.price}</strong> (${meta.name}) عبر تطبيق <strong>CIH Mobile</strong> إلى الحساب التالي:`;
    $('cashPlusAmountText').textContent = `${meta.price} (${meta.name})`;

    if (appConfig.demoCodesEnabled && openPayTab) {
      $('redeemInput').value = meta.demoCode;
    }

    updateWhatsappLinks();

    if (openPayTab) {
      document.querySelector('[data-pay="cih"]').click();
    }
    if (scroll) {
      const payCard = $('paymentCard');
      payCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      payCard.classList.remove('payment-highlight');
      void payCard.offsetWidth;
      payCard.classList.add('payment-highlight');
    }
  }

  document.querySelectorAll('[data-select-plan]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      selectPlan(btn.dataset.selectPlan, { scroll: true, openPayTab: true });
    });
  });

  document.querySelectorAll('[data-plan-card]').forEach((card) => {
    card.addEventListener('click', () => {
      selectPlan(card.dataset.planCard, { scroll: true, openPayTab: true });
    });
  });

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        const old = btn.textContent;
        btn.textContent = 'تم النسخ ✓';
        setTimeout(() => { btn.textContent = old; }, 1600);
      } catch {}
    });
  });

  function getDeviceId() {
    const key = 'morajaa_device_id';
    let id = localStorage.getItem(key);
    if (!id) {
      id = (crypto.randomUUID ? crypto.randomUUID() : `dev-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);
      localStorage.setItem(key, id);
    }
    return id;
  }

  $('redeemForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const banner = $('redeemStatus');
    const code = $('redeemInput').value.trim();
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (authSession?.accessToken) headers.Authorization = `Bearer ${authSession.accessToken}`;
      const resp = await fetch('/api/redeem-code', {
        method: 'POST',
        headers,
        body: JSON.stringify({ code, deviceId: getDeviceId() })
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'كود غير صالح');
      state.pro = {
        active: true,
        code: data.code,
        plan: data.plan,
        labelAr: data.labelAr,
        expiresAt: data.expiresAt
      };
      saveState();
      showBanner(
        banner,
        data.restored
          ? `تمت استعادة تفعيل "${data.labelAr}" على جهازك بنجاح.`
          : `مبروك! تم تفعيل "${data.labelAr}" بنجاح. اختفت الإعلانات وفتحت ميزة تصدير PDF والملخصات غير المحدودة.`,
        'success'
      );
    } catch (err) {
      showBanner(banner, err.message, 'error');
    }
  });

  async function verifyProStatus() {
    if (!state.pro?.active || !state.pro?.code) return;
    try {
      const resp = await fetch('/api/pro-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: state.pro.code, deviceId: getDeviceId() })
      });
      if (!resp.ok) return;
      const data = await resp.json();
      if (data.checked && data.active === false) {
        state.pro = { active: false, code: null, plan: 'free', labelAr: 'مجاني', expiresAt: null };
        saveState();
      }
    } catch {}
  }

  async function refreshAiStatus() {
    const pill = $('aiStatusPill');
    if (!pill) return;
    try {
      const resp = await fetch('/api/health');
      const data = await resp.json();
      if (data.aiMode === 'gemini') {
        pill.className = 'plan-badge ai-on';
        pill.textContent = 'الذكاء الاصطناعي وقراءة الدفاتر مفعّلان ✓';
      } else {
        pill.className = 'plan-badge';
        pill.textContent = 'الوضع المحلي الذكي (أضف مفتاح Gemini للدقة الكاملة)';
      }
    } catch {
      pill.textContent = 'الوضع المحلي';
    }
  }

  function normalizeWhatsappDigits(raw) {
    let digits = String(raw || '').replace(/[^\d]/g, '');
    if (digits.startsWith('00')) digits = digits.slice(2);
    if (digits.startsWith('0') && digits.length === 10) digits = `212${digits.slice(1)}`;
    return digits;
  }

  function formatRib(raw) {
    const digits = String(raw || '').replace(/\s+/g, '');
    if (/^\d{24}$/.test(digits)) {
      return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 22)} ${digits.slice(22, 24)}`;
    }
    return raw;
  }

  async function loadAppConfig() {
    try {
      const resp = await fetch('/api/config');
      if (!resp.ok) return;
      const cfg = await resp.json();
      appConfig = cfg;
      const pay = cfg.payment || {};

      if (cfg.demoCodesEnabled === false && $('demoCodesHint')) {
        $('demoCodesHint').style.display = 'none';
      }
      if (pay.cihRib) {
        const cleanRib = pay.cihRib.replace(/\s+/g, '');
        $('cihRibDisplay').textContent = formatRib(pay.cihRib);
        $('cihCopyBtn').dataset.copy = cleanRib;
        $('cihNote').textContent = 'أضف رقم هاتفك في وصف التحويل وأرسل صورة الوصل عبر واتساب لتستلم كود التفعيل فوراً.';
      }
      if (pay.cihHolder) {
        const holder = $('cihHolderDisplay');
        holder.textContent = `اسم صاحب الحساب: ${pay.cihHolder}`;
        holder.style.display = 'block';
      }
      if (pay.cashPlusPhone) {
        $('cashPlusPhoneDisplay').textContent = pay.cashPlusPhone;
        $('cashPlusCopyBtn').dataset.copy = pay.cashPlusPhone.replace(/\s+/g, '');
        $('cashPlusBox').style.display = 'flex';
      }
      updateWhatsappLinks();
    } catch {}
  }

  // ======================== STUDENT AUTH & CLOUD SYNC ========================
  const AUTH_STORAGE_KEY = 'morajaa_auth_session';
  let authMode = 'login';

  try {
    const savedAuth = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) || 'null');
    if (savedAuth?.accessToken) authSession = savedAuth;
  } catch {}

  function setSyncLabel(text, color = 'var(--ink-muted)') {
    const dot = $('syncDot');
    if (dot) { dot.textContent = text; dot.style.color = color; }
    const st = $('authSyncState');
    if (st) { st.textContent = text; st.style.color = color; }
  }

  function updateAccountUI() {
    const signedIn = Boolean(authSession?.accessToken && authSession?.email);
    const mobileBtn = $('mobileAccountBtn');
    if (mobileBtn) mobileBtn.textContent = signedIn ? 'متزامن ✓' : 'حسابي';
    const sideLabel = $('sidebarAccountLabel');
    if (sideLabel) sideLabel.textContent = signedIn ? authSession.email.split('@')[0] : 'حسابي والمزامنة';
    if (!signedIn) setSyncLabel('محلي', 'var(--ink-muted)');

    $('authLoggedOutView').style.display = signedIn ? 'none' : 'block';
    $('authLoggedInView').style.display = signedIn ? 'block' : 'none';
    if (signedIn) $('authUserEmail').textContent = authSession.email;
  }

  function persistSession(session, email) {
    authSession = {
      accessToken: session.accessToken,
      refreshToken: session.refreshToken || authSession?.refreshToken || '',
      email: email || authSession?.email || ''
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authSession));
    updateAccountUI();
  }

  function clearSession() {
    authSession = null;
    clearTimeout(syncTimer);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    updateAccountUI();
  }

  async function authFetch(url, options = {}, retry = true) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (authSession?.accessToken) headers.Authorization = `Bearer ${authSession.accessToken}`;
    const resp = await fetch(url, { ...options, headers });
    if (resp.status === 401 && retry && authSession?.refreshToken) {
      const ref = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: authSession.refreshToken })
      });
      if (ref.ok) {
        const rd = await ref.json();
        persistSession(rd.session, rd.user?.email || authSession.email);
        return authFetch(url, options, false);
      }
      clearSession();
    }
    return resp;
  }

  function mergeArraysById(localArr, cloudArr) {
    const map = new Map();
    for (const item of (cloudArr || [])) if (item?.id) map.set(item.id, item);
    for (const item of (localArr || [])) if (item?.id && !map.has(item.id)) map.set(item.id, item);
    return Array.from(map.values());
  }

  async function pushCloudSync({ silent = true } = {}) {
    if (!authSession?.accessToken) return;
    setSyncLabel('جارٍ الحفظ...', 'var(--amber)');
    try {
      const resp = await authFetch('/api/sync', {
        method: 'PUT',
        body: JSON.stringify({
          lessons: state.lessons,
          tasks: state.tasks,
          masteredCards: state.masteredCards,
          pomodorosToday: state.pomodorosToday,
          usage: state.usage,
          proCode: state.pro?.active ? (state.pro.code || null) : null
        })
      });
      if (!resp.ok) throw new Error('تعذر حفظ النسخة السحابية');
      setSyncLabel('متزامن سحابياً ✓', 'var(--success)');
      if (!silent) showBanner($('authInStatus'), 'تمت مزامنة جميع دروسك وبطاقاتك مع السحابة بنجاح ✓', 'success');
    } catch (err) {
      setSyncLabel('تعذر التزامن', 'var(--danger)');
      if (!silent) showBanner($('authInStatus'), err.message, 'error');
    }
  }

  function scheduleCloudSync() {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => pushCloudSync({ silent: true }), 1200);
  }

  async function pullAndMergeCloudSync() {
    if (!authSession?.accessToken) return;
    setSyncLabel('جارٍ المزامنة...', 'var(--amber)');
    try {
      const resp = await authFetch('/api/sync', { method: 'GET' });
      if (!resp.ok) throw new Error('تعذر تحميل الدروس السحابية');
      const data = await resp.json();

      if (data.exists) {
        const mergedLessons = mergeArraysById(state.lessons, data.lessons);
        // Keep most recent custom lessons first, samples last
        mergedLessons.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        state.lessons = mergedLessons;
        state.tasks = mergeArraysById(state.tasks, data.tasks);
        state.masteredCards = Array.from(new Set([...(data.masteredCards || []), ...(state.masteredCards || [])]));
        state.pomodorosToday = Math.max(Number(state.pomodorosToday) || 0, Number(data.pomodorosToday) || 0);
        if (data.usage?.date === todayKey()) {
          state.usage = { date: todayKey(), count: Math.max(Number(state.usage.count) || 0, Number(data.usage.count) || 0) };
        }
      }
      if (data.pro?.active) {
        state.pro = data.pro;
      }

      saveState({ skipSync: true });
      renderLessons();
      renderTasks();
      await pushCloudSync({ silent: true });
    } catch {
      setSyncLabel('وضع محلي', 'var(--ink-muted)');
    }
  }

  // Handle Google OAuth redirect hash (#access_token=...&refresh_token=...)
  async function handleOAuthRedirectHash() {
    const hash = window.location.hash || '';
    if (!hash.includes('access_token=')) return;
    const params = new URLSearchParams(hash.replace(/^#/, ''));
    const accessToken = params.get('access_token');
    const refreshToken = params.get('refresh_token') || '';
    history.replaceState(null, '', window.location.pathname + window.location.search);
    if (!accessToken) return;
    try {
      const meResp = await fetch('/api/auth/me', { headers: { Authorization: `Bearer ${accessToken}` } });
      if (!meResp.ok) return;
      const me = await meResp.json();
      persistSession({ accessToken, refreshToken }, me.user?.email || '');
      await pullAndMergeCloudSync();
    } catch {}
  }

  function openAccountModal() {
    updateAccountUI();
    $('authStatus').className = 'status-banner';
    $('authInStatus').className = 'status-banner';
    $('accountModal').classList.add('open');
  }

  $('mobileAccountBtn')?.addEventListener('click', openAccountModal);
  $('sidebarAccountBtn')?.addEventListener('click', openAccountModal);
  $('closeAccountModalBtn')?.addEventListener('click', () => $('accountModal').classList.remove('open'));
  $('accountModal')?.addEventListener('click', (e) => {
    if (e.target === $('accountModal')) $('accountModal').classList.remove('open');
  });

  function setAuthMode(mode) {
    authMode = mode;
    $('authTabLogin').classList.toggle('active', mode === 'login');
    $('authTabSignup').classList.toggle('active', mode === 'signup');
    $('authSubmitBtn').textContent = mode === 'login' ? 'تسجيل الدخول' : 'إنشاء حساب مجاني';
    $('authPassword').setAttribute('autocomplete', mode === 'login' ? 'current-password' : 'new-password');
    $('authStatus').className = 'status-banner';
  }
  $('authTabLogin')?.addEventListener('click', () => setAuthMode('login'));
  $('authTabSignup')?.addEventListener('click', () => setAuthMode('signup'));

  $('authForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const banner = $('authStatus');
    const btn = $('authSubmitBtn');
    const email = $('authEmail').value.trim();
    const password = $('authPassword').value;
    btn.disabled = true;
    showBanner(banner, authMode === 'login' ? 'جارٍ تسجيل الدخول...' : 'جارٍ إنشاء حسابك...', 'info');
    try {
      const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/signup';
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'تعذر إتمام العملية');
      persistSession(data.session, data.user?.email || email);
      $('authForm').reset();
      banner.className = 'status-banner';
      await pullAndMergeCloudSync();
    } catch (err) {
      showBanner(banner, err.message, 'error');
    } finally {
      btn.disabled = false;
    }
  });

  $('googleSignInBtn')?.addEventListener('click', async () => {
    const banner = $('authStatus');
    try {
      const resp = await fetch('/api/auth/google-url');
      const data = await resp.json();
      if (!resp.ok || !data.url) throw new Error(data.error || 'Google Sign-In غير مفعّل بعد.');
      window.location.href = data.url;
    } catch (err) {
      showBanner(banner, err.message, 'error');
    }
  });

  $('syncNowBtn')?.addEventListener('click', () => pushCloudSync({ silent: false }));
  $('authLogoutBtn')?.addEventListener('click', () => {
    clearSession();
    $('accountModal').classList.remove('open');
  });

  // Initial render
  updateChrome();
  updateAccountUI();
  renderLessons();
  renderTasks();
  updateTimerUI();
  selectPlan('exam_pack', { scroll: false, openPayTab: false });
  refreshAiStatus();
  loadAppConfig();
  verifyProStatus();
  handleOAuthRedirectHash().then(() => {
    if (authSession?.accessToken) pullAndMergeCloudSync();
  });
})();
