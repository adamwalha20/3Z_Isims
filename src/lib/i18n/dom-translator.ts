import { Locale } from './types';

type TranslationPair = [fr: string, ar: string];

/**
 * Comprehensive exact-phrase dictionary covering all pages, modals, badges,
 * bureau workspaces, admin consoles, placeholders, and PWA screens.
 * Key = exact trimmed English UI text (case-insensitive lookup also supported).
 */
const EXACT_PHRASES: Record<string, TranslationPair> = {
  // Common actions & buttons
  'Cancel': ['Annuler', 'ألغي'],
  'Close': ['Fermer', 'سكّر'],
  'Done': ['Terminé', 'تمّ'],
  'Confirm': ['Confirmer', 'ثبّت'],
  'Save': ['Enregistrer', 'سجّل'],
  'Saving...': ['Enregistrement...', 'قاعد يسجّل...'],
  'Save changes': ['Enregistrer les modifications', 'سجّل التغييرات'],
  'Save & Log Changes': ['Enregistrer et journaliser', 'سجّل ووثّق التغييرات'],
  'Saving Changes...': ['Enregistrement...', 'قاعد يسجّل...'],
  'Delete': ['Supprimer', 'فسّخ'],
  'Deleting...': ['Suppression...', 'قاعد يفسّخ...'],
  'Edit': ['Modifier', 'بدّل'],
  'Add': ['Ajouter', 'زيد'],
  'Send': ['Envoyer', 'ابعث'],
  'Send note': ['Envoyer la note', 'ابعث الملاحظة'],
  'Got it': ['Compris', 'فهمت'],
  'Loading...': ['Chargement...', 'قاعد يحمّل...'],
  'Loading workspace...': ['Chargement de l’espace...', 'قاعد يحمّل في المنصة...'],
  'Back': ['Retour', 'ارجع'],
  'Back to Admin': ['Retour à l’administration', 'ارجع للإدارة'],
  'Open': ['Ouvrir', 'حلّ'],
  'View': ['Consulter', 'شوف'],
  'Copy': ['Copier', 'انسخ'],
  'Copied': ['Copié', 'تم النسخ'],
  'Link': ['Lien', 'رابط'],
  'Verify': ['Vérifier', 'تثبّت'],
  'Search...': ['Rechercher...', 'لوّج...'],
  'Clear': ['Effacer', 'امسح'],
  'Approve': ['Approuver', 'وافق'],
  'Reject': ['Refuser', 'ارفض'],
  'Revise': ['À revoir', 'راجع'],
  'Discuss': ['Discuter', 'نقاش'],
  'Mark done': ['Marquer terminé', 'تمّت'],
  'Exit preview': ['Quitter l’aperçu', 'اخرج من المعاينة'],
  'Sign Out': ['Déconnexion', 'تسجيل الخروج'],
  'Switch User': ['Changer de compte', 'بدّل الحساب'],

  // Header, Sidebar & BottomNav
  'Home': ['Accueil', 'الرئيسية'],
  'Pass': ['Pass QR', 'بطاقة QR'],
  'Menu': ['Menu', 'القائمة'],
  'Workspace': ['Espace de travail', 'فضاء العمل'],
  'Roles': ['Rôles', 'الأدوار'],
  'Admin': ['Admin', 'أدمن'],
  'Member view': ['Vue Membre', 'واجهة عضو'],
  'Lead view': ['Vue Chef d’unité', 'واجهة قائد قسم'],
  'Bureau (All)': ['Bureau (Tous)', 'البيرو (الكل)'],
  'Club Administrator': ['Administrateur du Club', 'مدير النادي'],
  'Student Member': ['Membre Étudiant', 'عضو طالب'],
  'Department Lead': ['Responsable Département', 'رئيس قسم'],
  'Bureau Officer': ['Membre du Bureau', 'عضو مكتب'],
  'Full club settings, roles & approvals': ['Paramètres complets, rôles et validations', 'إعدادات النادي، الأدوار والموافقات'],
  'Personal tasks, events & QR pass': ['Tâches personnelles, événements et pass QR', 'مهامك الشخصية، التظاهرات وبطاقة QR'],
  'Department team & project coordination': ['Coordination d’équipe et projets du département', 'تنسيق فريق ومشاريع القسم'],
  'Executive workspaces & publishing': ['Espaces exécutifs et publication', 'فضاءات المكتب والنشر'],
  'Your overview, tasks & pass': ['Vue d’ensemble, tâches et pass', 'نظرة عامة، مهامك وبطاقتك'],
  'Check-in pass & session history': ['Pass de présence et historique', 'بطاقة الحضور وسجل الحصص'],
  'Assigned work & team board': ['Tâches assignées et tableau d’équipe', 'المهام المكلف بيها ولوحة الفريق'],
  'Recordings, notes & agendas': ['Enregistrements, notes et ordres du jour', 'التسجيلات، الملاحظات وجدول الأعمال'],
  'Club leaderboard & milestones': ['Classement du club et récompenses', 'ترتيب الأعضاء والأوسمة'],
  'Signed PDF credentials & QR verify': ['Certificats PDF signés et vérification QR', 'شهادات PDF ممضاة وتثبّت بالـ QR'],
  'Club polls & official bureau votes': ['Sondages du club et votes du bureau', 'استطلاعات النادي وتصويت البيرو'],
  'Workshops & campus calendar': ['Ateliers et calendrier du campus', 'الورشات وروزنامة النادي'],
  'Club updates & notices': ['Annonces et actualités du club', 'أخبار وإعلانات النادي'],
  'Scan member QR passes': ['Scanner les pass QR des membres', 'سكاني بطاقات QR متاع الأعضاء'],
  'Review pending student applications': ['Valider les demandes d’adhésion', 'مراجعة طلبات الانضمام'],
  'Officer attendance breakdown': ['Suivi de présence du bureau', 'إحصائيات حضور البيرو'],
  'Active student initiatives': ['Initiatives étudiantes actives', 'مشاريع الطلبة الناشطة'],
  'Club units & contributors': ['Unités du club et contributeurs', 'أقسام النادي والمساهمين'],
  'Shared files & handover records': ['Fichiers partagés et passation', 'الملفات المشتركة ووثائق التسليم'],
  'Student directory': ['Annuaire des étudiants', 'دليل الطلبة'],
  'Viewing as': ['Aperçu en tant que', 'معاينة بصفتك'],
  '— navigation and permissions match this role': ['— la navigation et les permissions correspondent à ce rôle', '— القوائم والصلاحيات مطابقة لهذا الدور'],

  // Bureau Positions
  'President': ['Président', 'الرئيس'],
  'Vice President': ['Vice-Président', 'نائب الرئيس'],
  'Secretary General': ['Secrétaire Général', 'الكاتب العام'],
  'Treasurer': ['Trésorier', 'أمين المال'],
  'Training & Innovation': ['Formation & Innovation', 'التكوين والابتكار'],
  'Training & Innovation Manager': ['Responsable Formation & Innovation', 'مسؤول التكوين والابتكار'],
  'HR Manager': ['Responsable RH', 'مسؤول الموارد البشرية'],
  'Marketing & Design': ['Marketing & Design', 'التسويق والتصميم'],
  'Marketing & Design Manager': ['Responsable Marketing & Design', 'مسؤول التسويق والتصميم'],
  'Sustainable Campus': ['Campus Durable', 'الحرم المستدام'],
  'Sustainable Campus Manager': ['Responsable Campus Durable', 'مسؤول الحرم المستدام'],
  'Comms & Engagement': ['Communication & Engagement', 'التواصل والتفاعل'],
  'Communication & Engagement Manager': ['Responsable Communication', 'مسؤول التواصل'],
  'Events Manager': ['Responsable Événements', 'مسؤول التظاهرات'],
  'Project Manager': ['Chef de Projets', 'مدير المشاريع'],
  'Partnerships': ['Partenariats', 'الشراكات'],
  'Partnerships & Sponsorship Lead': ['Responsable Partenariats & Sponsoring', 'مسؤول الشراكات والرعاية'],
  'Overview': ['Vue globale', 'نظرة عامة'],
  'All Bureau Workspaces': ['Tous les espaces Bureau', 'كل فضاءات البيرو'],

  // Dashboard & Bureau Cockpits
  'My Attendance QR': ['Mon Pass QR', 'بطاقة الحضور QR'],
  'Member Attendance Pass': ['Pass de Présence Membre', 'بطاقة حضور العضو'],
  'Present at physical sessions for instant check-in': ['Présentez ce pass lors des séances présentielles', 'ورّي هذا الكود في الحصص الحضورية للتسجيل الفوري'],
  'Club Leaderboard': ['Classement du Club', 'ترتيب النادي'],
  'New Chapter Task': ['Nouvelle Tâche du Club', 'مهمة جديدة للنادي'],
  'Create an actionable item and set XP priority': ['Créez une tâche et définissez sa priorité XP', 'اعمل مهمة جديدة وحدّد أولوية نقاط XP'],
  'Create task': ['Créer la tâche', 'اعمل المهمة'],
  'Create Task': ['Créer une tâche', 'اعمل مهمة'],
  'New task': ['Nouvelle tâche', 'مهمة جديدة'],
  'Ask for changes': ['Demander des modifications', 'اطلب تعديلات'],
  'Send clear revision notes to the assignee': ['Envoyez des instructions claires au responsable', 'ابعث ملاحظات واضحة للعضو المكلّف'],
  'Require review before XP': ['Validation requise avant les XP', 'لازم مراجعة قبل احتساب الـ XP'],
  'Priority': ['Priorité', 'الأولوية'],
  'Title': ['Titre', 'العنوان'],
  'Title *': ['Titre *', 'العنوان *'],
  'Details (optional)': ['Détails (facultatif)', 'تفاصيل (اختياري)'],
  'Description': ['Description', 'الوصف'],
  'Status': ['Statut', 'الحالة'],
  'Due date': ['Date limite', 'آخر أجل'],
  'Assignee': ['Assigné à', 'مكلّف بيها'],
  'Chapter Presidency': ['Présidence du Chapitre', 'رئاسة النادي'],
  'Active members': ['Membres actifs', 'أعضاء ناشطين'],
  'Bureau seats': ['Postes du Bureau', 'مقاعد البيرو'],
  'Assigned officers': ['Responsables nommés', 'مسؤولين مكلّفين'],
  'Resolutions': ['Résolutions', 'القرارات'],
  'Adopted this term': ['Adoptées ce mandat', 'معتمدة في هذه العهدة'],
  'In chapter archive': ['Dans les archives du club', 'في أرشيف النادي'],
  'Schedule assembly': ['Planifier une assemblée', 'برمج اجتماع عام'],
  'Log Executive Follow-up': ['Enregistrer un suivi exécutif', 'سجّل متابعة تنفيذية'],
  'Save follow-up': ['Enregistrer le suivi', 'سجّل المتابعة'],
  'Record Treasury Entry': ['Enregistrer une opération financière', 'سجّل عملية مالية'],
  'Save entry': ['Enregistrer', 'سجّل العملية'],
  'Expense (-)': ['Dépense (-)', 'مصاريف (-)'],
  'Income (+)': ['Revenu (+)', 'مداخيل (+)'],
  'Amount (TND) *': ['Montant (TND) *', 'المبلغ (دينار) *'],
  'Category': ['Catégorie', 'الصنف'],
  'Human Resources & Membership': ['Ressources Humaines & Adhésions', 'الموارد البشرية والعضويات'],
  'Member approvals, onboarding & department placement': ['Validations, intégration et affectation', 'موافقات الأعضاء والتوزيع على الأقسام'],
  'Recent Student Applications': ['Demandes d’adhésion récentes', 'طلبات الانضمام الأخيرة'],
  'Accept': ['Accepter', 'اقبل'],
  'Interview': ['Entretien', 'مقابلة'],
  'New campaign': ['Nouvelle campagne', 'حملة جديدة'],
  'Mark published': ['Marquer publiée', 'انشرها'],
  'Sustainable Campus Initiatives': ['Initiatives Campus Durable', 'مبادرات الحرم المستدام'],
  'Partnerships & Sponsors': ['Partenariats & Sponsors', 'الشراكات والرعاة'],
  'Mark confirmed': ['Marquer confirmé', 'أكّد الشراكة'],
  'Secretary General Records': ['Archives du Secrétaire Général', 'سجلات الكاتب العام'],
  'Meetings logged': ['Réunions enregistrées', 'الاجتماعات المسجلة'],
  'Recorded decisions': ['Décisions enregistrées', 'القرارات المسجلة'],
  'Vault files': ['Fichiers du coffre', 'ملفات الأرشيف'],
  'Schedule meeting': ['Planifier une réunion', 'برمج اجتماع'],
  'Schedule Meeting': ['Planifier une réunion', 'برمج اجتماع'],
  'Events & Campus Logistics': ['Événements & Logistique Campus', 'التظاهرات واللوجستيك'],
  'Open calendar': ['Ouvrir le calendrier', 'حلّ الروزنامة'],
  'Events listed': ['Événements listés', 'التظاهرات المبرمجة'],
  'Registrations': ['Inscriptions', 'التسجيلات'],
  'Project Delivery': ['Suivi des Projets', 'متابعة المشاريع'],
  'View projects': ['Voir les projets', 'شوف المشاريع'],
  'Blocked tasks': ['Tâches bloquées', 'مهام معلّقة'],
  'Completed tasks': ['Tâches terminées', 'مهام مكتملة'],
  'Communications & Member Updates': ['Communication & Annonces', 'التواصل وأخبار الأعضاء'],
  'Post announcement': ['Publier une annonce', 'انشر إعلان'],
  'Plan workshop': ['Planifier un atelier', 'برمج ورشة'],
  'New project': ['Nouveau projet', 'مشروع جديد'],

  // Tasks Page
  'Assign New Task': ['Assigner une nouvelle tâche', 'اسند مهمة جديدة'],
  'Delegate an operational deliverable to a member': ['Déléguez un livrable opérationnel à un membre', 'كلّف عضو بمهمة محدّدة'],
  'Require bureau review before awarding XP': ['Validation du bureau requise avant d’attribuer les XP', 'موافقة البيرو مطلوبة قبل إعطاء نقاط XP'],
  'Edit Task': ['Modifier la tâche', 'تعديل المهمة'],
  'Changes are saved to the activity log': ['Les modifications sont enregistrées dans le journal', 'التغييرات تتسجّل في سجل النشاط'],
  'Move task to Recycle Bin': ['Déplacer vers la Corbeille', 'انقل المهمة لسلة المحذوفات'],
  'Move to Recycle Bin': ['Déplacer vers la Corbeille', 'انقل لسلة المحذوفات'],
  'Request changes': ['Demander des modifications', 'اطلب تعديل'],
  'No tasks match your current filters.': ['Aucune tâche ne correspond à vos filtres.', 'ما فمّا حتى مهمة تطابق البحث متاعك.'],
  'To do': ['À faire', 'باش تتعمل'],
  'In progress': ['En cours', 'قاعدة تخدم'],
  'In review': ['En révision', 'في المراجعة'],
  'Completed': ['Terminé', 'مكتملة'],
  'Empty': ['Vide', 'فارغة'],
  'No comments yet': ['Aucun commentaire pour le moment', 'ما فمّا حتى تعليق لتوّا'],
  'Loading discussion...': ['Chargement de la discussion...', 'قاعد يحمّل النقاش...'],

  // Certificates Page
  'Verified Certificates': ['Certificats Vérifiés', 'الشهادات المعتمدة'],
  'Auto-generate personalized PDF credentials for all session attendees with presenter signature & QR verification': [
    'Générez automatiquement des certificats PDF personnalisés avec signature du formateur et QR de vérification',
    'خرّج شهادات PDF أوتوماتيكية لكل اللي حضرو في الحصة بإمضاء المقدّم و QR للتثبّت',
  ],
  'Issue & Sign Certificates': ['Émettre & Signer des Certificats', 'إصدار وإمضاء الشهادات'],
  'Issue & Sign Verified Certificates': ['Émettre & Signer des Certificats Vérifiés', 'إصدار وإمضاء شهادات معتمدة'],
  'Sign once — automatically personalize PDFs for all session attendees or a single member': [
    'Signez une seule fois — personnalisez automatiquement les PDF pour tous les participants ou un seul membre',
    'صحّح مرّة برك — وتخرج شهادة PDF باسم كل واحد حضر في الحصة أو لعضو معيّن',
  ],
  'Session Attendees (Auto)': ['Participants de la séance (Auto)', 'حاضرين في الحصة (أوتوماتيكي)'],
  'Single Member': ['Membre unique', 'عضو واحد'],
  'Guest': ['Invité', 'ضيف'],
  'Recipients *': ['Destinataires *', 'المستفيدون *'],
  'Workshop / Event / Project Title *': ['Titre de l’atelier / événement / projet *', 'عنوان الورشة / التظاهرة / المشروع *'],
  'Description / Distinction (optional)': ['Description / Mention (facultatif)', 'وصف / تميّز (اختياري)'],
  'Presenter Name *': ['Nom du formateur / intervenant *', 'اسم المقدّم *'],
  'Presenter Title / Role *': ['Titre / Rôle du formateur *', 'صفة المقدّم *'],
  'Issue Date': ['Date d’émission', 'تاريخ الإصدار'],
  'Presenter Signature *': ['Signature du formateur *', 'إمضاء المقدّم *'],
  'Signed': ['Signé', 'ممضاة'],
  'Upload PNG': ['Importer PNG', 'ارفع صورة PNG'],
  'Sign here with mouse, trackpad, or finger': ['Signez ici avec la souris ou le doigt', 'صحّح هنا بالـ mouse ولا بالصبع'],
  'Email PDF download, verification code & LinkedIn link to recipients automatically': [
    'Envoyer automatiquement par e-mail le lien PDF, le code de vérification et le bouton LinkedIn',
    'ابعث رابط الـ PDF وكود التثبّت وزر LinkedIn أوتوماتيكياً على الـ Email متاعهم',
  ],
  'Signed by Presenter': ['Signé par le formateur', 'ممضاة من طرف'],
  'Verified': ['Vérifié', 'معتمدة'],
  'Revoked': ['Révoqué', 'ملغاة'],
  'No certificates yet': ['Aucun certificat pour le moment', 'ما فمّا حتى شهادة لتوّا'],
  'Issue certificates': ['Émettre des certificats', 'أصدر شهادات'],
  'Issue Verified Certificate': ['Émettre le certificat vérifié', 'أصدر الشهادة المعتمدة'],
  'Generating...': ['Génération...', 'قاعد يخرّج...'],
  'Already Issued': ['Déjà émis', 'ديجا خرجتلو'],
  'Download Official PDF': ['Télécharger le PDF officiel', 'هبّط الشهادة PDF'],
  'Add to LinkedIn': ['Ajouter à LinkedIn', 'زيدها في LinkedIn'],
  'Authentic Verified Certificate': ['Certificat Authentique Vérifié', 'شهادة أصلية ومعتمدة'],
  'Certificate Revoked': ['Certificat Révoqué', 'شهادة ملغاة'],
  'Awarded To': ['Décerné à', 'ممنوحة إلى'],
  'Issued On': ['Émis le', 'تاريخ الإصدار'],
  'Signed & Presented By': ['Signé et présenté par', 'ممضاة ومقدّمة من طرف'],
  'Open Portal': ['Ouvrir le portail', 'حلّ البوابة'],

  // Polls Page
  'Polls & Bureau Voting': ['Sondages & Votes du Bureau', 'التصويت واستطلاعات الرأي'],
  'Community workshop polls and official bureau resolutions with quorum tracking': [
    'Sondages communautaires et votes officiels du bureau avec suivi du quorum',
    'استطلاعات الأعضاء وتصويت البيرو الرسمي مع متابعة النصاب (Quorum)',
  ],
  'New Poll / Vote': ['Nouveau Sondage / Vote', 'تصويت / استطلاع جديد'],
  'Club Polls': ['Sondages du Club', 'استطلاعات النادي'],
  'Official Bureau Votes': ['Votes Officiels du Bureau', 'تصويت البيرو الرسمي'],
  'Archived / Closed': ['Archivés / Clôturés', 'مغلق / أرشيف'],
  'Bureau Vote': ['Vote Bureau', 'تصويت البيرو'],
  'Club Poll': ['Sondage Club', 'استطلاع النادي'],
  'Anonymous': ['Anonyme', 'سرّي'],
  'Closed': ['Clôturé', 'مسكّر'],
  'Quorum Reached': ['Quorum atteint', 'النصاب مكتمل'],
  'Pending Quorum': ['Quorum en attente', 'في انتظار النصاب'],
  'No polls in this view': ['Aucun sondage dans cette vue', 'ما فمّا حتى تصويت هنا'],
  'Create Poll or Bureau Vote': ['Créer un sondage ou un vote du bureau', 'اعمل استطلاع ولا تصويت بيرو'],
  'Gather student feedback or record an official bureau decision': [
    'Recueillez l’avis des étudiants ou enregistrez un vote officiel du bureau',
    'خذ راي الطلبة ولا سجّل قرار رسمي متاع البيرو',
  ],
  'Launch Poll': ['Publier le sondage', 'انشر التصويت'],
  'Publishing...': ['Publication...', 'قاعد ينشر...'],
  'Question / Motion *': ['Question / Motion *', 'السؤال / المقترح *'],
  'Context / Details (optional)': ['Contexte / Détails (facultatif)', 'التفاصيل (اختياري)'],
  'Poll Scope': ['Portée du vote', 'نطاق التصويت'],
  'Closing Deadline (optional)': ['Date de clôture (facultatif)', 'آخر أجل للتصويت (اختياري)'],
  'Minimum Quorum Required (officers)': ['Quorum minimum requis (officiers)', 'النصاب الأدنى المطلوب (أعضاء البيرو)'],
  'Voting Options *': ['Options de vote *', 'اختيارات التصويت *'],
  'Add option': ['Ajouter une option', 'زيد اختيار'],
  'Anonymous ballot': ['Vote anonyme', 'تصويت سرّي'],
  'Allow multiple choices': ['Autoriser plusieurs choix', 'السماح بأكثر من اختيار'],

  // Calendar, Sessions & Guest Registration
  'New Session': ['Nouvelle Séance', 'حصة جديدة'],
  'New Physical Session': ['Nouvelle Séance Présentielle', 'حصة حضورية جديدة'],
  'Automatically placed on the Club Calendar as a Draft until you confirm & publish': [
    'Ajoutée au calendrier en tant que brouillon jusqu’à confirmation et publication',
    'تتحط طول في الروزنامة كـ مسودّة حتى تثبّتها وتنشرها للأعضاء',
  ],
  'Save as Draft': ['Enregistrer en brouillon', 'سجّل كمسودّة'],
  'Confirm & Publish': ['Confirmer & Publier', 'ثبّت وانشر'],
  'Draft · Bureau Only': ['Brouillon · Bureau uniquement', 'مسودّة · للبيرو فقط'],
  'Draft (Hidden)': ['Brouillon (Masqué)', 'مسودّة (مخفية)'],
  'Open Session': ['Ouvrir la séance', 'حلّ الحصة'],
  'Guest Link': ['Lien Invité', 'رابط الضيوف'],
  'All Members': ['Tous les membres', 'الأعضاء الكل'],
  'Bureau Only': ['Bureau uniquement', 'البيرو فقط'],
  'Department': ['Département', 'القسم'],
  'Session Title *': ['Titre de la séance *', 'عنوان الحصة *'],
  'Session Type': ['Type de séance', 'نوع الحصة'],
  'Campus Location *': ['Lieu sur le campus *', 'المكان في الـ ISIMS *'],
  'Date *': ['Date *', 'التاريخ *'],
  'Start Time (Tunis) *': ['Heure de début (Tunis) *', 'وقت البداية (تونس) *'],
  'Late After (Mins)': ['Retard après (min)', 'التأخير بعد (دقيقة)'],
  'Target Audience on Calendar (after confirmation)': [
    'Public cible sur le calendrier (après confirmation)',
    'شكون يراها في الروزنامة (بعد التأكيد)',
  ],
  'All Club Members': ['Tous les membres du club', 'أعضاء النادي الكل'],
  'Visible to every approved member': ['Visible par tous les membres approuvés', 'تظهر لكل عضو مقبول'],
  'Bureau & Admin': ['Bureau & Admin', 'البيرو والأدمن'],
  'Restricted to executive officers': ['Réservé aux membres du bureau', 'مخصصة لأعضاء البيرو فقط'],
  'Specific Department': ['Département spécifique', 'قسم معيّن'],
  'Members of chosen unit + Bureau': ['Membres du département + Bureau', 'أعضاء القسم المحدد + البيرو'],
  'On-Time XP': ['XP à l’heure', 'XP في الوقت'],
  'Late XP': ['XP en retard', 'XP متأخّر'],
  'Checkout bonus (+5 XP)': ['Bonus sortie (+5 XP)', 'مكافأة الخروج (+5 XP)'],
  'Event Governance & Traceability': ['Gouvernance & Traçabilité des événements', 'حوكمة وتتبع التظاهرات'],
  'Logistics Ready': ['Logistique prête', 'اللوجستيك حاضر'],
  'Open to All Students': ['Ouvert à tous les étudiants', 'مفتوحة لكل الطلبة'],
  'Get My Free Guest QR Ticket': ['Obtenir mon ticket QR invité gratuit', 'خذ تذكرة QR للضيوف مجاناً'],
  'Save QR Ticket (PNG)': ['Enregistrer le ticket QR (PNG)', 'سجّل تذكرة الـ QR'],
  'Guest QR Ticket Confirmed': ['Ticket QR Invité Confirmé', 'تذكرة الضيف مؤكّدة'],
  'Checked In at Event': ['Enregistré à l’événement', 'تم تسجيل الدخول'],
  'Member Login': ['Connexion Membre', 'دخول الأعضاء'],

  // Attendance & Scanner
  'Physical Hub': ['Hub Présentiel', 'الحضور المباشر'],
  'Analytics': ['Analytique', 'الإحصائيات'],
  'Dashboard': ['Tableau de bord', 'لوحة التحكم'],
  'Open Attendance': ['Ouvrir la présence', 'افتح تسجيل الحضور'],
  'Pause Scanning': ['Mettre en pause', 'وقّف السكان مؤقتاً'],
  'Issue Certificates': ['Émettre les certificats', 'أصدر الشهادات'],
  'Cryptographically Signed & Offline Ready': ['Signé cryptographiquement · Prêt hors ligne', 'مشفّر وآمن · يخدم حتى بلا إنترنت'],
  'Offline Mode · Cached Encrypted Pass Ready': ['Mode hors ligne · Pass chiffré prêt', 'وضع بدون إنترنت · البطاقة جاهزة'],

  // Admin Roles & Member Approvals
  'Bureau Mandates & Member Roles': ['Mandats du Bureau & Rôles des Membres', 'مناصب البيرو وأدوار الأعضاء'],
  'Assign students to the 12 bureau positions and manage workspace permissions.': [
    'Assignez les étudiants aux 12 postes du bureau et gérez les permissions.',
    'عيّن الطلبة في الـ 12 منصب متاع البيرو وتصرّف في الصلاحيات.',
  ],
  'Audit Logs & Undo': ['Journal d’audit & Annulation', 'سجل التغييرات والتراجع'],
  'Assign Officer': ['Nommer un responsable', 'عيّن مسؤول'],
  'Reassign': ['Réassigner', 'بدّل المسؤول'],
  'Vacate Position': ['Libérer le poste', 'فرّغ المنصب'],
  'Unassigned': ['Non attribué', 'شاغر'],
  'No officer assigned': ['Aucun responsable assigné', 'ما فمّاش مسؤول مكلّف'],
  'Vacant': ['Vacant', 'شاغر'],
  'Assigned': ['Attribué', 'مكلّف'],
  'Executive Mandate': ['Mandat Exécutif', 'منصب تنفيذي'],
  'Operational Cockpit Enabled': ['Tableau opérationnel activé', 'لوحة التحكم مفعّلة'],
  'Role:': ['Rôle :', 'الدور:'],
  'Member': ['Membre', 'عضو'],
  'Bureau': ['Bureau', 'بيرو'],
  'Select Registered Member to Assign:': ['Sélectionner un membre inscrit :', 'اختار عضو مسجّل للتعيين:'],

  // PWA & iPhone Guide
  'Install 3ZERO on iPhone': ['Installer 3ZERO sur iPhone', 'نزّل 3ZERO على الـ iPhone'],
  'Install 3ZERO App': ['Installer l’application 3ZERO', 'نزّل تطبيق 3ZERO'],
  'Unlock Offline QR Pass & iOS Push alerts': ['Débloquez le Pass QR hors ligne et les alertes Push iOS', 'فعّل الـ QR بلا إنترنت وإشعارات iOS'],
  'Fast access, Offline QR Pass & push alerts': ['Accès rapide, Pass QR hors ligne et notifications', 'دخول سريع، QR بلا إنترنت وإشعارات فورية'],
  'Install': ['Installer', 'نزّل'],
  'How': ['Guide', 'الطريقة'],
  'Add 3ZERO to your iPhone': ['Ajouter 3ZERO sur votre iPhone', 'زيد 3ZERO لشاشة الـ iPhone'],
  'Works like a native iOS app with Offline QR Pass & Push Alerts': [
    'Fonctionne comme une app iOS avec Pass QR hors ligne et notifications Push',
    'يخدم كيما تطبيق iOS عادي مع QR بلا إنترنت وإشعارات Push',
  ],
  '1. Tap the Share button in Safari': ['1. Appuyez sur Partager dans Safari', '1. انزل على زر Share في Safari'],
  '2. Tap "Add to Home Screen"': ['2. Appuyez sur « Sur l’écran d’accueil »', '2. اختار "Add to Home Screen"'],
  'Enable Push Alerts': ['Activer les notifications Push', 'فعّل إشعارات Push'],

  // Meetings Modal
  'Appears on the Calendar as a Draft until you confirm & publish to the chosen audience': [
    'Apparaît sur le calendrier en brouillon jusqu’à confirmation et publication',
    'يظهر في الروزنامة كمسودّة حتى تثبّتو وتنشرو للأعضاء المعنيين',
  ],
  'Add Meeting Recording': ['Ajouter un enregistrement', 'زيد تسجيل الاجتماع'],
  'Upload File': ['Importer un fichier', 'ارفع ملف'],
  'Google Drive Import': ['Importer via Google Drive', 'رابط Google Drive'],
  'Save & Attach Recording': ['Enregistrer et joindre', 'سجّل وأرفق التسجيل'],
};

// Build case-insensitive lookup map once
const LOWER_PHRASE_MAP = new Map<string, TranslationPair>();
for (const [enText, pair] of Object.entries(EXACT_PHRASES)) {
  LOWER_PHRASE_MAP.set(enText.trim().toLowerCase(), pair);
}

// Dynamic regex patterns for parameterized labels
interface PatternRule {
  regex: RegExp;
  fr: (...args: string[]) => string;
  ar: (...args: string[]) => string;
}

const PATTERN_RULES: PatternRule[] = [
  {
    regex: /^Welcome,\s+(.+)$/i,
    fr: (_, name) => `Bienvenue, ${name}`,
    ar: (_, name) => `مرحبا، ${name}`,
  },
  {
    regex: /^My Certificates \((\d+)\)$/i,
    fr: (_, n) => `Mes Certificats (${n})`,
    ar: (_, n) => `شهاداتي (${n})`,
  },
  {
    regex: /^All Issued \((\d+)\)$/i,
    fr: (_, n) => `Tous les certificats (${n})`,
    ar: (_, n) => `كل الشهادات (${n})`,
  },
  {
    regex: /^All \((\d+)\)$/i,
    fr: (_, n) => `Tous (${n})`,
    ar: (_, n) => `الكل (${n})`,
  },
  {
    regex: /^To do \((\d+)\)$/i,
    fr: (_, n) => `À faire (${n})`,
    ar: (_, n) => `باش تتعمل (${n})`,
  },
  {
    regex: /^In progress \((\d+)\)$/i,
    fr: (_, n) => `En cours (${n})`,
    ar: (_, n) => `قاعدة تخدم (${n})`,
  },
  {
    regex: /^In review \((\d+)\)$/i,
    fr: (_, n) => `En révision (${n})`,
    ar: (_, n) => `في المراجعة (${n})`,
  },
  {
    regex: /^Completed \((\d+)\)$/i,
    fr: (_, n) => `Terminées (${n})`,
    ar: (_, n) => `مكتملة (${n})`,
  },
  {
    regex: /^Bureau Mandates \((\d+)\)$/i,
    fr: (_, n) => `Mandats du Bureau (${n})`,
    ar: (_, n) => `مناصب البيرو (${n})`,
  },
  {
    regex: /^All Members \((\d+)\)$/i,
    fr: (_, n) => `Tous les membres (${n})`,
    ar: (_, n) => `كل الأعضاء (${n})`,
  },
  {
    regex: /^Approvals \((\d+)\)$/i,
    fr: (_, n) => `Validations (${n})`,
    ar: (_, n) => `الموافقات (${n})`,
  },
  {
    regex: /^Applications \((\d+)\)$/i,
    fr: (_, n) => `Demandes (${n})`,
    ar: (_, n) => `الطلبات (${n})`,
  },
  {
    regex: /^Directory \((\d+)\)$/i,
    fr: (_, n) => `Annuaire (${n})`,
    ar: (_, n) => `الدليل (${n})`,
  },
  {
    regex: /^Checked-In Attendees \((\d+)\)$/i,
    fr: (_, n) => `Participants enregistrés (${n})`,
    ar: (_, n) => `الحاضرين المسجّلين (${n})`,
  },
  {
    regex: /^Issue to All Attendees \((\d+)\)$/i,
    fr: (_, n) => `Émettre pour tous les participants (${n})`,
    ar: (_, n) => `أصدر لكل الحاضرين (${n})`,
  },
  {
    regex: /^(\d+) personalized PDFs ready$/i,
    fr: (_, n) => `${n} certificats PDF personnalisés prêts`,
    ar: (_, n) => `${n} شهادة PDF باسم كل عضو جاهزة`,
  },
  {
    regex: /^Bureau Quorum:\s*(\d+)\s*\/\s*(\d+)\s*officers$/i,
    fr: (_, cur, req) => `Quorum du Bureau : ${cur} / ${req} membres`,
    ar: (_, cur, req) => `نصاب البيرو: ${cur} / ${req} أعضاء`,
  },
  {
    regex: /^(\d{4}[–-]\d{4})\s+Mandate$/i,
    fr: (_, y) => `Mandat ${y}`,
    ar: (_, y) => `عهدة ${y}`,
  },
  {
    regex: /^Rank #(\d+)$/i,
    fr: (_, n) => `Rang #${n}`,
    ar: (_, n) => `المرتبة #${n}`,
  },
  {
    regex: /^(\d+) Total XP$/i,
    fr: (_, n) => `${n} XP Total`,
    ar: (_, n) => `${n} نقطة XP`,
  },
  {
    regex: /^(\d+) upcoming$/i,
    fr: (_, n) => `${n} à venir`,
    ar: (_, n) => `${n} قادمة`,
  },
  {
    regex: /^(\d+) active$/i,
    fr: (_, n) => `${n} actifs`,
    ar: (_, n) => `${n} ناشطة`,
  },
  {
    regex: /^(\d+) published$/i,
    fr: (_, n) => `${n} publiées`,
    ar: (_, n) => `${n} منشورة`,
  },
  {
    regex: /^(\d+) awaiting review$/i,
    fr: (_, n) => `${n} en attente`,
    ar: (_, n) => `${n} في الانتظار`,
  },
];

// Placeholder translations
const PLACEHOLDER_MAP: Record<string, TranslationPair> = {
  'Search member, workshop, or code...': ['Rechercher un membre, atelier ou code...', 'لوّج على عضو، ورشة، ولا كود...'],
  'Write an update, question, or link...': ['Écrivez une mise à jour, question ou lien...', 'اكتب تحديث، سؤال، ولا رابط...'],
  'Search registered members by name, student matricule, study field, or skills...': [
    'Rechercher par nom, matricule, filière ou compétences...',
    'لوّج بالاسم، رقم الطالب، الشعبة، ولا المهارات...',
  ],
  'Search by student name, email, or university matricule...': [
    'Rechercher par nom, e-mail ou matricule...',
    'لوّج بالاسم، الـ Email، ولا رقم التسجيل...',
  ],
  'e.g. IoT Solar Monitoring Workshop': ['ex. Atelier IoT Solaire', 'مثال: ورشة IoT الطاقة الشمسية'],
  'e.g. Best date for the IoT Solar Workshop?': ['ex. Meilleure date pour l’atelier IoT ?', 'مثال: أحسن نهار لورشة الـ IoT؟'],
  'Who presented this session?': ['Qui a animé cette séance ?', 'شكون قدّم هذه الحصة؟'],
  'Search tasks...': ['Rechercher une tâche...', 'لوّج على مهمة...'],
  'Search meetings...': ['Rechercher une réunion...', 'لوّج على اجتماع...'],
};

const LOWER_PLACEHOLDER_MAP = new Map<string, TranslationPair>();
for (const [k, v] of Object.entries(PLACEHOLDER_MAP)) {
  LOWER_PLACEHOLDER_MAP.set(k.trim().toLowerCase(), v);
}

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'SVG', 'PATH', 'TEXTAREA']);

function translateString(raw: string, locale: Locale): string | null {
  if (locale === 'en') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 220) return null;
  // Skip pure numbers, emails, URLs, verification codes
  if (/^[\d\s.,:+/%#-]+$/.test(trimmed)) return null;
  if (/^https?:\/\//i.test(trimmed) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return null;
  if (/^3Z-[A-Z0-9-]+$/.test(trimmed)) return null;

  const idx = locale === 'fr' ? 0 : 1;
  const exact = LOWER_PHRASE_MAP.get(trimmed.toLowerCase());
  if (exact) {
    return raw.replace(trimmed, exact[idx]);
  }

  for (const rule of PATTERN_RULES) {
    const match = trimmed.match(rule.regex);
    if (match) {
      const translated = idx === 0 ? rule.fr(...match) : rule.ar(...match);
      return raw.replace(trimmed, translated);
    }
  }

  return null;
}

function shouldSkipElement(el: Element | null): boolean {
  if (!el) return true;
  if (SKIP_TAGS.has(el.tagName)) return true;
  if (el.classList?.contains('material-symbols-outlined')) return true;
  if (el.hasAttribute('data-no-translate')) return true;
  return false;
}

const originalTextMap = new WeakMap<Text, string>();
const translatedTextMap = new WeakMap<Text, string>();
const originalPlaceholderMap = new WeakMap<HTMLInputElement | HTMLTextAreaElement, string>();

let isApplying = false;

export function applyDomTranslations(locale: Locale) {
  if (typeof document === 'undefined' || !document.body || isApplying) return;
  isApplying = true;
  try {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const textNode = node as Text;
      const parent = textNode.parentElement;
      if (shouldSkipElement(parent)) continue;

      const currentVal = textNode.nodeValue || '';
      const lastTranslated = translatedTextMap.get(textNode);

      // If React updated the node to a brand-new string, refresh stored original
      if (!originalTextMap.has(textNode) || (lastTranslated !== undefined && currentVal !== lastTranslated)) {
        originalTextMap.set(textNode, currentVal);
      }

      const original = originalTextMap.get(textNode) || '';

      if (locale === 'en') {
        if (currentVal !== original) {
          textNode.nodeValue = original;
        }
        translatedTextMap.delete(textNode);
      } else {
        const next = translateString(original, locale);
        if (next && next !== currentVal) {
          textNode.nodeValue = next;
          translatedTextMap.set(textNode, next);
        }
      }
    }

    // Translate input/textarea placeholders
    const inputs = document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[placeholder], textarea[placeholder]');
    const idx = locale === 'fr' ? 0 : 1;
    inputs.forEach((el) => {
      if (el.hasAttribute('data-no-translate')) return;
      if (!originalPlaceholderMap.has(el)) {
        originalPlaceholderMap.set(el, el.placeholder);
      }
      const orig = originalPlaceholderMap.get(el) || '';
      if (locale === 'en') {
        if (el.placeholder !== orig) el.placeholder = orig;
      } else {
        const mapped = LOWER_PLACEHOLDER_MAP.get(orig.trim().toLowerCase());
        if (mapped && el.placeholder !== mapped[idx]) {
          el.placeholder = mapped[idx];
        }
      }
    });
  } finally {
    isApplying = false;
  }
}

export function observeDomTranslations(getLocale: () => Locale): () => void {
  if (typeof document === 'undefined' || !document.body) return () => {};
  let rafId: number | null = null;

  const schedule = () => {
    if (isApplying || rafId !== null) return;
    rafId = window.requestAnimationFrame(() => {
      rafId = null;
      const loc = getLocale();
      if (loc !== 'en') {
        applyDomTranslations(loc);
      }
    });
  };

  const observer = new MutationObserver(() => {
    schedule();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
  });

  return () => {
    observer.disconnect();
    if (rafId !== null) window.cancelAnimationFrame(rafId);
  };
}
