import { Locale } from './types';

type TranslationPair = [fr: string, ar: string];

/**
 * Comprehensive exact-phrase dictionary covering all pages, modals, badges,
 * bureau workspaces, admin consoles, placeholders, and PWA screens.
 * Key = exact trimmed English UI text (case-insensitive lookup also supported).
 */
const EXACT_PHRASES: Record<string, TranslationPair> = {
  // Regional Supervisor / South Coordinator
  'South Coordinator': ['Coordinatrice du Sud', 'منسقة الجنوب'],
  'SOUTH COORDINATOR': ['COORDINATRICE DU SUD', 'منسقة الجنوب'],
  'Regional Supervisor': ['Superviseure Régionale', 'مشرفة جهوية'],
  'Regional Supervisor Oversight': ['Supervision Régionale (Vue Globale)', 'إشراف جهوي (رؤية شاملة)'],
  // Common actions & buttons
  'Cancel': ['Annuler', 'ألغي'],
  'Close': ['Fermer', 'سكّر'],
  'Done': ['Terminé', 'تمّ'],
  'Confirm': ['Confirmer', 'ثبّت'],
  'Confirm Action': ['Confirmer l’action', 'أكّد العملية'],
  'Save': ['Enregistrer', 'سجّل'],
  'Saving...': ['Enregistrement...', 'قاعد يسجّل...'],
  'Save changes': ['Enregistrer les modifications', 'سجّل التغييرات'],
  'Save & Log Changes': ['Enregistrer et journaliser', 'سجّل ووثّق التغييرات'],
  'Saving Changes...': ['Enregistrement...', 'قاعد يسجّل...'],
  'Delete': ['Supprimer', 'فسّخ'],
  'Deleting...': ['Suppression...', 'قاعد يفسّخ...'],
  'Edit': ['Modifier', 'بدّل'],
  'Edit Details': ['Modifier les détails', 'عدّل التفاصيل'],
  'Add': ['Ajouter', 'زيد'],
  'Send': ['Envoyer', 'ابعث'],
  'Send note': ['Envoyer la note', 'ابعث الملاحظة'],
  'Got it': ['Compris', 'فهمت'],
  'Loading...': ['Chargement...', 'قاعد يحمّل...'],
  'Loading workspace...': ['Chargement de l’espace...', 'قاعد يحمّل في المنصة...'],
  'Back': ['Retour', 'ارجع'],
  'Back to Admin': ['Retour à l’administration', 'ارجع للإدارة'],
  'Back to 3ZERO Hub': ['Retour au Hub 3ZERO', 'ارجع لمنصة 3ZERO'],
  'Back to Attendance Hub': ['Retour au Hub Présence', 'ارجع لصفحة الحضور'],
  'Back to Meetings': ['Retour aux réunions', 'ارجع للاجتماعات'],
  'Back to Sessions': ['Retour aux séances', 'ارجع للحصص'],
  'Back to sign in': ['Retour à la connexion', 'ارجع لتسجيل الدخول'],
  'Open': ['Ouvrir', 'حلّ'],
  'Open details': ['Ouvrir les détails', 'شوف التفاصيل'],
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
  'Sign Out & Return to Login': ['Se déconnecter et retourner à la connexion', 'خروج والرجوع لتسجيل الدخول'],
  'Sign Out of Workspace': ['Se déconnecter de l’espace', 'خروج من المنصة'],
  'Switch User': ['Changer de compte', 'بدّل الحساب'],
  'Retry': ['Réessayer', 'عاود جرب'],
  'Refresh Data': ['Actualiser les données', 'حدّث المعطيات'],
  'Refresh Vault': ['Actualiser le coffre', 'حدّث الوثائق'],
  'Export CSV': ['Exporter CSV', 'خرّج CSV'],
  'Export CSV log': ['Exporter le journal CSV', 'خرّج السجل CSV'],
  'Export Report CSV': ['Exporter le rapport CSV', 'خرّج التقرير CSV'],
  'Download PNG': ['Télécharger PNG', 'هبّط PNG'],
  'Remove': ['Retirer', 'نحّي'],
  'Suspend': ['Suspendre', 'علّق الحساب'],
  'Reactivate': ['Réactiver', 'عاود فعّل'],
  'Reinstate': ['Réintégrer', 'رجّع العضو'],
  'Purge': ['Purger définitivement', 'فسّخ نهائياً'],
  'Correct': ['Corriger', 'صلّح'],
  'Correct Text': ['Corriger le texte', 'صلّح النص'],
  'Stop': ['Arrêter', 'وقّف'],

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

  // Members Directory & Hub Shortcuts (from user's screenshot!)
  'Members & Directory': ['Membres & Annuaire', 'الأعضاء والدليل'],
  'Edit my profile': ['Modifier mon profil', 'عدّل بروفايلي'],
  'Edit My Profile': ['Modifier mon profil', 'عدّل بروفايلي'],
  'Departments': ['Départements', 'الأقسام'],
  'Projects': ['Projets', 'المشاريع'],
  'Student initiatives': ['Initiatives étudiantes', 'مشاريع الطلبة'],
  'Events': ['Événements', 'التظاهرات'],
  'Campus calendar': ['Calendrier du campus', 'روزنامة النادي'],
  'Document Vault': ['Coffre Documents', 'وثائق النادي'],
  'Documents': ['Documents', 'الوثائق'],
  'QR Pass': ['Pass QR', 'بطاقة QR'],
  'Wallet Pass': ['Pass numérique', 'البطاقة الرقمية'],
  'Session check-in': ['Pointage séance', 'تسجيل الحضور'],
  'My Profile': ['Mon Profil', 'بروفايلي'],
  'Account & alerts': ['Compte & alertes', 'الحساب والتنبيهات'],
  'Chapter Roster': ['Liste des Membres', 'قائمة أعضاء النادي'],
  'Registered students at ISIMS Sfax': ['Étudiants inscrits à l’ISIMS Sfax', 'الطلبة المسجّلين في ISIMS صفاقس'],
  'No members match your criteria.': ['Aucun membre ne correspond à vos critères.', 'ما فمّا حتى عضو يطابق البحث.'],
  'No members assigned yet.': ['Aucun membre assigné pour le moment.', 'ما فمّاش أعضاء مكلّفين لتوّا.'],
  'Share Member ID': ['Partager ID Membre', 'بارطاجي رقم العضو'],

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
  'Partnerships & Sponsorships': ['Partenariats & Sponsoring', 'الشراكات والرعاية'],
  'Overview': ['Vue globale', 'نظرة عامة'],
  'All Bureau Workspaces': ['Tous les espaces Bureau', 'كل فضاءات البيرو'],
  'Communications & Media': ['Communication & Médias', 'التواصل والإعلام'],
  'Events & Logistics': ['Événements & Logistique', 'التظاهرات واللوجستيك'],
  'General Secretariat': ['Secrétariat Général', 'الكتابة العامة'],
  'General Secretariat & Governance': ['Secrétariat Général & Gouvernance', 'الكتابة العامة والحوكمة'],
  'Finance & Budget': ['Finances & Budget', 'المالية والميزانية'],
  'Members & HR': ['Membres & RH', 'الأعضاء والموارد البشرية'],

  // Dashboard & Bureau Cockpits
  'My Attendance QR': ['Mon Pass QR', 'بطاقة الحضور QR'],
  'Member Attendance Pass': ['Pass de Présence Membre', 'بطاقة حضور العضو'],
  'Present at physical sessions for instant check-in': ['Présentez ce pass lors des séances présentielles', 'ورّي هذا الكود في الحصص الحضورية للتسجيل الفوري'],
  'Club Leaderboard': ['Classement du Club', 'ترتيب النادي'],
  'Chapter Standings': ['Classement du Chapitre', 'ترتيب الأعضاء'],
  'Sorted by XP & completed tasks': ['Trié par XP et tâches accomplies', 'مرتّب حسب نقاط XP والمهام المكتملة'],
  'Contribution Tiers': ['Niveaux de contribution', 'مستويات المساهمة'],
  'Your current standing': ['Votre position actuelle', 'ترتيبك الحالي'],
  'Adjust XP': ['Ajuster les XP', 'تعديل نقاط XP'],
  'New Chapter Task': ['Nouvelle Tâche du Club', 'مهمة جديدة للنادي'],
  'Create an actionable item and set XP priority': ['Créez une tâche et définissez sa priorité XP', 'اعمل مهمة جديدة وحدّد أولوية نقاط XP'],
  'Create task': ['Créer la tâche', 'اعمل المهمة'],
  'Create Task': ['Créer une tâche', 'اعمل مهمة'],
  'New task': ['Nouvelle tâche', 'مهمة جديدة'],
  'Assign task': ['Assigner une tâche', 'اسند مهمة'],
  'Ask for changes': ['Demander des modifications', 'اطلب تعديلات'],
  'Send clear revision notes to the assignee': ['Envoyez des instructions claires au responsable', 'ابعث ملاحظات واضحة للعضو المكلّف'],
  'Require review before XP': ['Validation requise avant les XP', 'لازم مراجعة قبل احتساب الـ XP'],
  'Priority': ['Priorité', 'الأولوية'],
  'Low': ['Faible', 'ضعيف'],
  'Medium': ['Moyen', 'متوسط'],
  'High': ['Élevé', 'عالي'],
  'Urgent': ['Urgent', 'عاجل'],
  'Low (10 XP)': ['Faible (10 XP)', 'ضعيف (10 XP)'],
  'Medium (10 XP)': ['Moyen (10 XP)', 'متوسط (10 XP)'],
  'High (20 XP)': ['Élevé (20 XP)', 'عالي (20 XP)'],
  'Urgent (20 XP)': ['Urgent (20 XP)', 'عاجل (20 XP)'],
  'Title': ['Titre', 'العنوان'],
  'Title *': ['Titre *', 'العنوان *'],
  'Details (optional)': ['Détails (facultatif)', 'تفاصيل (اختياري)'],
  'Description': ['Description', 'الوصف'],
  'Description *': ['Description *', 'الوصف *'],
  'Description & goals': ['Description & objectifs', 'الوصف والأهداف'],
  'Status': ['Statut', 'الحالة'],
  'Due date': ['Date limite', 'آخر أجل'],
  'Target date': ['Date cible', 'التاريخ المستهدف'],
  'Target completion': ['Fin prévue', 'تاريخ الانتهاء المتوقع'],
  'Assignee': ['Assigné à', 'مكلّف بيها'],
  'Assign to yourself...': ['Assigner à vous-même...', 'اسندها لروحك...'],
  'Chapter Presidency': ['Présidence du Chapitre', 'رئاسة النادي'],
  'Chapter direction, university relations & bureau leadership': ['Direction du club, relations universitaires et bureau', 'توجيه النادي، العلاقات الجامعية وقيادة البيرو'],
  'Active members': ['Membres actifs', 'أعضاء ناشطين'],
  'Bureau seats': ['Postes du Bureau', 'مقاعد البيرو'],
  'Assigned officers': ['Responsables nommés', 'مسؤولين مكلّفين'],
  'Resolutions': ['Résolutions', 'القرارات'],
  'Adopted this term': ['Adoptées ce mandat', 'معتمدة في هذه العهدة'],
  'In chapter archive': ['Dans les archives du club', 'في أرشيف النادي'],
  'Schedule assembly': ['Planifier une assemblée', 'برمج اجتماع عام'],
  'Vice President Coordination': ['Coordination Vice-Président', 'تنسيق نائب الرئيس'],
  'Cross-team follow-ups, urgent blockers & meeting resolutions': ['Suivis inter-équipes, blocages urgents et décisions', 'متابعة الأقسام، المشاكل العاجلة وقرارات الاجتماعات'],
  'Add follow-up': ['Ajouter un suivi', 'زيد متابعة'],
  'Log Executive Follow-up': ['Enregistrer un suivi exécutif', 'سجّل متابعة تنفيذية'],
  'Resolution or action title *': ['Titre de la résolution ou action *', 'عنوان القرار أو المتابعة *'],
  'Save follow-up': ['Enregistrer le suivi', 'سجّل المتابعة'],
  'Club Treasury': ['Trésorerie du Club', 'خزينة النادي'],
  'Budget tracking, sponsorships & expense receipts': ['Suivi du budget, sponsoring et justificatifs', 'متابعة الميزانية، الرعاية والفواتير'],
  'Available balance': ['Solde disponible', 'الرصيد المتاح'],
  'Total income': ['Total revenus', 'مجموع المداخيل'],
  'Total expenses': ['Total dépenses', 'مجموع المصاريف'],
  'Log entry (TND)': ['Nouvelle écriture (TND)', 'سجّل عملية (دينار)'],
  'Record Treasury Entry': ['Enregistrer une opération financière', 'سجّل عملية مالية'],
  'Save entry': ['Enregistrer', 'سجّل العملية'],
  'Expense (-)': ['Dépense (-)', 'مصاريف (-)'],
  'Income (+)': ['Revenu (+)', 'مداخيل (+)'],
  'Amount (TND) *': ['Montant (TND) *', 'المبلغ (دينار) *'],
  'Category': ['Catégorie', 'الصنف'],
  'University Grant': ['Subvention universitaire', 'منحة جامعية'],
  'Logistics & Printing': ['Logistique & Impression', 'لوجستيك وطباعة'],
  'Refreshments & Catering': ['Rafraîchissements & Restauration', 'مرطبات وضيافة'],
  'Equipment & Sensors': ['Équipement & Capteurs', 'معدّات وحسّاسات'],
  'Other': ['Autre', 'أخرى'],
  'Human Resources & Membership': ['Ressources Humaines & Adhésions', 'الموارد البشرية والعضويات'],
  'Member approvals, onboarding & department placement': ['Validations, intégration et affectation', 'موافقات الأعضاء والتوزيع على الأقسام'],
  'Recent Student Applications': ['Demandes d’adhésion récentes', 'طلبات الانضمام الأخيرة'],
  'Accept': ['Accepter', 'اقبل'],
  'Interview': ['Entretien', 'مقابلة'],
  'New campaign': ['Nouvelle campagne', 'حملة جديدة'],
  'Visual assets, social media posts & campus posters': ['Visuels, réseaux sociaux et affiches campus', 'التصاميم، منشورات السوشيال ميديا والمعلّقات'],
  'Mark published': ['Marquer publiée', 'انشرها'],
  'Sustainable Campus Initiatives': ['Initiatives Campus Durable', 'مبادرات الحرم المستدام'],
  'Campus recycling, tree planting & energy tracking': ['Recyclage, plantation d’arbres et énergie', 'الرسكلة، غراسة الأشجار ومتابعة الطاقة'],
  'Partnerships & Sponsors': ['Partenariats & Sponsors', 'الشراكات والرعاة'],
  'External partners, institutional agreements & grants': ['Partenaires externes, conventions et subventions', 'الشركاء الخارجيين والاتفاقيات والمنح'],
  'Mark confirmed': ['Marquer confirmé', 'أكّد الشراكة'],
  'Secretary General Records': ['Archives du Secrétaire Général', 'سجلات الكاتب العام'],
  'Meeting minutes (PV), club charters & archived records': ['PV de réunions, chartes et archives du club', 'محاضر الجلسات، القانون الأساسي والأرشيف'],
  'Meetings logged': ['Réunions enregistrées', 'الاجتماعات المسجلة'],
  'Recorded decisions': ['Décisions enregistrées', 'القرارات المسجلة'],
  'Vault files': ['Fichiers du coffre', 'ملفات الأرشيف'],
  'Minutes & handover docs': ['PV et documents de passation', 'محاضر الجلسات ووثائق التسليم'],
  'Schedule meeting': ['Planifier une réunion', 'برمج اجتماع'],
  'Schedule Meeting': ['Planifier une réunion', 'برمج اجتماع'],
  'Events & Campus Logistics': ['Événements & Logistique Campus', 'التظاهرات واللوجستيك'],
  'Workshops, room bookings & attendee check-in': ['Ateliers, réservation de salles et pointage', 'الورشات، حجز القاعات وتسجيل الحضور'],
  'Open calendar': ['Ouvrir le calendrier', 'حلّ الروزنامة'],
  'Events listed': ['Événements listés', 'التظاهرات المبرمجة'],
  'Registrations': ['Inscriptions', 'التسجيلات'],
  'Across club events': ['Sur tous les événements', 'في كل تظاهرات النادي'],
  'Door check-in enabled': ['Pointage à l’entrée activé', 'تسجيل الدخول في الباب مفعّل'],
  'Project Delivery': ['Suivi des Projets', 'متابعة المشاريع'],
  'Student initiatives, milestones & sprint progress': ['Projets étudiants, jalons et avancement', 'مبادرات الطلبة، المراحل وتقدّم الخدمة'],
  'View projects': ['Voir les projets', 'شوف المشاريع'],
  'Blocked tasks': ['Tâches bloquées', 'مهام معلّقة'],
  'Needing support': ['Besoin d’aide', 'تستحق مساعدة'],
  'Completed tasks': ['Tâches terminées', 'مهام مكتملة'],
  'Communications & Member Updates': ['Communication & Annonces', 'التواصل وأخبار الأعضاء'],
  'Club announcements, email broadcasts & member notices': ['Annonces du club, e-mails et avis', 'إعلانات النادي، الإيميلات وتنبيهات الأعضاء'],
  'Post announcement': ['Publier une annonce', 'انشر إعلان'],
  'Pinned': ['Épinglées', 'مثبّتة'],
  'Featured at top of feed': ['Mise en avant en haut du fil', 'ظاهرة فوق في أول القائمة'],
  'In-app & email opted-in': ['Dans l’app et par e-mail', 'في التطبيق وعلى الـ Email'],
  'Technical workshops, peer mentoring & student prototypes': ['Ateliers techniques, mentorat et prototypes', 'ورشات تقنية، تأطير ومشاريع الطلبة'],
  'Plan workshop': ['Planifier un atelier', 'برمج ورشة'],
  'New project': ['Nouveau projet', 'مشروع جديد'],
  'Recent Activity': ['Activité récente', 'النشاط الأخير'],
  'Recent Bureau Decisions': ['Décisions récentes du Bureau', 'قرارات البيرو الأخيرة'],
  'Recent Club Documents': ['Documents récents du Club', 'وثائق النادي الأخيرة'],
  'Recent Entries': ['Opérations récentes', 'العمليات الأخيرة'],
  'Club Activity': ['Activité du Club', 'نشاط النادي'],
  'Club Bulletin': ['Bulletin du Club', 'نشرة النادي'],
  'Announcements': ['Annonces', 'الإعلانات'],
  'Club updates, meeting calls, and chapter notices': ['Actualités du club, convocations et avis', 'أخبار النادي، دعوات الاجتماعات والإشعارات'],
  'Publish notice': ['Publier l’annonce', 'انشر الإعلان'],
  'Pin notice to top of feed': ['Épingler l’annonce en haut', 'ثبّت الإعلان فوق'],
  'Message *': ['Message *', 'الرسالة *'],
  'From the Bureau': ['Du Bureau', 'من البيرو'],

  // Projects & Documents & Departments
  'Project name *': ['Nom du projet *', 'اسم المشروع *'],
  'Budget (TND)': ['Budget (TND)', 'الميزانية (دينار)'],
  'Estimated budget (TND)': ['Budget estimé (TND)', 'الميزانية المقدّرة (دينار)'],
  'TND Pool': ['Budget total TND', 'ميزانية المشاريع'],
  'Active peers': ['Pairs actifs', 'أعضاء ناشطين'],
  'Club Health': ['Santé du Club', 'صحّة النادي'],
  'Optimal': ['Optimal', 'ممتاز'],
  'Pipeline': ['Pipeline', 'المشاريع'],
  'Sprint Milestones': ['Jalons du sprint', 'مراحل الإنجاز'],
  'Volunteers Active': ['Bénévoles actifs', 'متطوّعين ناشطين'],
  'In Planning': ['En planification', 'في التخطيط'],
  'Active Incubation': ['Incubation active', 'حاضنة ناشطة'],
  'Charter & Statutes': ['Charte & Statuts', 'القانون الأساسي'],
  'Official Meeting Minutes': ['PV Officiels des Réunions', 'محاضر الجلسات الرسمية'],
  'Event Runbook': ['Guide d’Événement', 'دليل تنظيم التظاهرات'],
  'Training Material': ['Support de Formation', 'مواد التكوين'],
  'Handover Guide': ['Guide de Passation', 'دليل التسليم'],
  'Charters, meeting minutes, and handover guides': ['Chartes, PV de réunions et guides de passation', 'القانون الأساسي، محاضر الجلسات وأدلة التسليم'],
  'All types': ['Tous les types', 'كل الأنواع'],
  'All units': ['Toutes les unités', 'كل الأقسام'],
  'All Departments': ['Tous les départements', 'كل الأقسام'],
  'All departments (Club-wide)': ['Tous les départements (Club entier)', 'كل الأقسام (النادي الكل)'],
  'All chapter teams active': ['Toutes les équipes actives', 'كل فرق النادي ناشطة'],
  'Across active departments': ['Dans les départements actifs', 'على كل الأقسام الناشطة'],

  // Tasks Page
  'Task Board': ['Tableau des Tâches', 'لوحة المهام'],
  'Track deliverables, team assignments, and review status': ['Suivez les livrables, les attributions et les validations', 'تبع المهام، التكليفات وحالة المراجعة'],
  'Assign New Task': ['Assigner une nouvelle tâche', 'اسند مهمة جديدة'],
  'Delegate an operational deliverable to a member': ['Déléguez un livrable opérationnel à un membre', 'كلّف عضو بمهمة محدّدة'],
  'Require bureau review before awarding XP': ['Validation du bureau requise avant d’attribuer les XP', 'موافقة البيرو مطلوبة قبل إعطاء نقاط XP'],
  'Edit Task': ['Modifier la tâche', 'تعديل المهمة'],
  'Changes are saved to the activity log': ['Les modifications sont enregistrées dans le journal', 'التغييرات تتسجّل في سجل النشاط'],
  'Move task to Recycle Bin': ['Déplacer vers la Corbeille', 'انقل المهمة لسلة المحذوفات'],
  'Move to Recycle Bin': ['Déplacer vers la Corbeille', 'انقل لسلة المحذوفات'],
  'Request changes': ['Demander des modifications', 'اطلب تعديل'],
  'Changes requested:': ['Modifications demandées :', 'تعديلات مطلوبة:'],
  'No tasks match your current filters.': ['Aucune tâche ne correspond à vos filtres.', 'ما فمّا حتى مهمة تطابق البحث متاعك.'],
  'To do': ['À faire', 'باش تتعمل'],
  'In progress': ['En cours', 'قاعدة تخدم'],
  'In review': ['En révision', 'في المراجعة'],
  'Completed': ['Terminé', 'مكتملة'],
  'Empty': ['Vide', 'فارغة'],
  'No comments yet': ['Aucun commentaire pour le moment', 'ما فمّا حتى تعليق لتوّا'],
  'Loading discussion...': ['Chargement de la discussion...', 'قاعد يحمّل النقاش...'],
  'Audit note': ['Note d’audit', 'ملاحظة تدقيق'],
  'Reason *': ['Motif *', 'السبب *'],
  'Reason for edit *': ['Motif de la modification *', 'سبب التعديل *'],
  'Reason for Changes *': ['Motif des modifications *', 'سبب التغييرات *'],
  'Reason for changes *': ['Motif des modifications *', 'سبب التغييرات *'],
  'Reason for Deletion *': ['Motif de la suppression *', 'سبب الحذف *'],
  'Required Audit Log': ['Journal d’audit requis', 'إجباري لسجل التدقيق'],
  'Preservation Notice': ['Avis de préservation', 'ملاحظة الحفظ'],
  'Permanent Preservation Guaranteed': ['Préservation permanente garantie', 'الحفظ الدائم مضمون'],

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
  'Loading checked-in attendees...': ['Chargement des participants...', 'قاعد يحمّل في الحاضرين...'],
  'Choose a physical session to auto-load attendees...': ['Choisir une séance pour charger les participants...', 'اختار حصة باش تجيب الحاضرين أوتوماتيكياً...'],
  'Select student member...': ['Sélectionner un membre...', 'اختار عضو طالب...'],
  'Download Official PDF': ['Télécharger le PDF officiel', 'هبّط الشهادة PDF'],
  'Add to LinkedIn': ['Ajouter à LinkedIn', 'زيدها في LinkedIn'],
  'Authentic Verified Certificate': ['Certificat Authentique Vérifié', 'شهادة أصلية ومعتمدة'],
  'Certificate Revoked': ['Certificat Révoqué', 'شهادة ملغاة'],
  'Certificate Not Found': ['Certificat introuvable', 'الشهادة موش موجودة'],
  'Awarded To': ['Décerné à', 'ممنوحة إلى'],
  'Issued On': ['Émis le', 'تاريخ الإصدار'],
  'Signed & Presented By': ['Signé et présenté par', 'ممضاة ومقدّمة من طرف'],
  'Open Portal': ['Ouvrir le portail', 'حلّ البوابة'],
  '3Z Lab Project': ['Projet 3Z Lab', 'مشروع 3Z Lab'],
  'Leadership': ['Leadership', 'قيادة'],
  'Achievement': ['Réussite', 'إنجاز'],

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
  'Club-Wide Poll (All Members)': ['Sondage Club (Tous les membres)', 'استطلاع عام (الأعضاء الكل)'],
  'Official Bureau Vote (Officers Only)': ['Vote Officiel Bureau (Officiers uniquement)', 'تصويت رسمي للبيرو (البيرو فقط)'],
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
  'Create Session': ['Créer la séance', 'اعمل الحصة'],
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
  'Department (optional)': ['Département (facultatif)', 'القسم (اختياري)'],
  'Session Title *': ['Titre de la séance *', 'عنوان الحصة *'],
  'Session Type': ['Type de séance', 'نوع الحصة'],
  'Training Session': ['Séance de formation', 'حصة تكوين'],
  'Conference': ['Conférence', 'ندوة / مؤتمر'],
  'Club Event': ['Événement du Club', 'تظاهرة النادي'],
  'General Assembly': ['Assemblée Générale', 'جلسة عامة'],
  'General Club Assembly': ['Assemblée Générale du Club', 'الجلسة العامة للنادي'],
  'Bureau Meeting': ['Réunion du Bureau', 'اجتماع البيرو'],
  'Department Meeting': ['Réunion de Département', 'اجتماع قسم'],
  'Department Sync': ['Sync Département', 'اجتماع القسم'],
  'Project Sprint': ['Sprint Projet', 'جلسة مشروع'],
  'Project Work Session': ['Séance de travail Projet', 'حصة عمل مشروع'],
  'Other Physical Session': ['Autre séance présentielle', 'حصة حضورية أخرى'],
  'Campus Location *': ['Lieu sur le campus *', 'المكان في الـ ISIMS *'],
  'Physical Location': ['Lieu physique', 'المكان الحضوري'],
  'Location / Venue': ['Lieu / Salle', 'المكان / القاعة'],
  'Room or location': ['Salle ou lieu', 'القاعة أو المكان'],
  'Capacity': ['Capacité', 'طاقة الاستيعاب'],
  'Date *': ['Date *', 'التاريخ *'],
  'Date & start time': ['Date et heure de début', 'التاريخ ووقت البداية'],
  'Start Time *': ['Heure de début *', 'وقت البداية *'],
  'End Time': ['Heure de fin', 'وقت النهاية'],
  'End Time *': ['Heure de fin *', 'وقت النهاية *'],
  'Duration': ['Durée', 'المدة'],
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
  'Choose target department...': ['Choisir le département cible...', 'اختار القسم المستهدف...'],
  'On-Time XP': ['XP à l’heure', 'XP في الوقت'],
  'Late XP': ['XP en retard', 'XP متأخّر'],
  'Checkout bonus (+5 XP)': ['Bonus sortie (+5 XP)', 'مكافأة الخروج (+5 XP)'],
  'Event Governance & Traceability': ['Gouvernance & Traçabilité des événements', 'حوكمة وتتبع التظاهرات'],
  'Event Preparation': ['Préparation d’événement', 'تحضير التظاهرة'],
  'Logistics Ready': ['Logistique prête', 'اللوجستيك حاضر'],
  'Open to All Students': ['Ouvert à tous les étudiants', 'مفتوحة لكل الطلبة'],
  'Get My Free Guest QR Ticket': ['Obtenir mon ticket QR invité gratuit', 'خذ تذكرة QR للضيوف مجاناً'],
  'Generating QR Ticket...': ['Génération du ticket QR...', 'قاعد يخرّج في التذكرة...'],
  'Save QR Ticket (PNG)': ['Enregistrer le ticket QR (PNG)', 'سجّل تذكرة الـ QR'],
  'Guest QR Ticket Confirmed': ['Ticket QR Invité Confirmé', 'تذكرة الضيف مؤكّدة'],
  'Checked In at Event': ['Enregistré à l’événement', 'تم تسجيل الدخول'],
  'Member Login': ['Connexion Membre', 'دخول الأعضاء'],
  'Loading event details...': ['Chargement de l’événement...', 'قاعد يحمّل تفاصيل التظاهرة...'],
  'Show this QR code at the entrance for instant check-in.': ['Présentez ce QR code à l’entrée pour un pointage instantané.', 'ورّي هذا الكود في الباب للدخول الفوري.'],
  'Full Name *': ['Nom complet *', 'الاسم واللقب *'],
  'Full name *': ['Nom complet *', 'الاسم واللقب *'],
  'Email Address *': ['Adresse e-mail *', 'البريد الإلكتروني *'],
  'Email address *': ['Adresse e-mail *', 'البريد الإلكتروني *'],
  'Email address': ['Adresse e-mail', 'البريد الإلكتروني'],
  'Institution / Faculty': ['Établissement / Faculté', 'المعهد / الكلية'],
  'Student ID / Class (optional)': ['Matricule / Classe (facultatif)', 'رقم الطالب / القسم (اختياري)'],

  // Attendance & Scanner
  'Physical Hub': ['Hub Présentiel', 'الحضور المباشر'],
  'Analytics': ['Analytique', 'الإحصائيات'],
  'Dashboard': ['Tableau de bord', 'لوحة التحكم'],
  'Open Attendance': ['Ouvrir la présence', 'افتح تسجيل الحضور'],
  'Pause Scanning': ['Mettre en pause', 'وقّف السكان مؤقتاً'],
  'Issue Certificates': ['Émettre les certificats', 'أصدر الشهادات'],
  'Cryptographically Signed & Offline Ready': ['Signé cryptographiquement · Prêt hors ligne', 'مشفّر وآمن · يخدم حتى بلا إنترنت'],
  'Offline Mode · Cached Encrypted Pass Ready': ['Mode hors ligne · Pass chiffré prêt', 'وضع بدون إنترنت · البطاقة جاهزة'],
  'Generating encrypted pass...': ['Génération du pass chiffré...', 'قاعد يحضّر البطاقة المشفّرة...'],
  'Renew QR': ['Renouveler le QR', 'جدّد الـ QR'],
  'Camera Scanner': ['Scanner Caméra', 'كاميرا السكان'],
  'Camera is paused': ['Caméra en pause', 'الكاميرا متوقفة'],
  'Start Scanner': ['Démarrer le scanner', 'ابدأ السكان'],
  'Open Scanner': ['Ouvrir le scanner', 'حلّ السكانير'],
  'Live Device Camera': ['Caméra en direct', 'كاميرا مباشرة'],
  'Ready for next scan': ['Prêt pour le prochain scan', 'حاضر للسكان الجاي'],
  'Manual Fallback Search': ['Recherche manuelle', 'بحث يدوي'],
  'Manual Member Search': ['Recherche manuelle de membre', 'بحث يدوي عن عضو'],
  'Live Attendance List': ['Liste de présence en direct', 'قائمة الحضور المباشر'],
  'Arrival Time': ['Heure d’arrivée', 'وقت الوصول'],
  'Attendance Rate': ['Taux de présence', 'نسبة الحضور'],
  'Attendance & XP': ['Présence & XP', 'الحضور و XP'],
  'Attendance XP': ['XP Présence', 'XP الحضور'],
  'Attended Sessions': ['Séances suivies', 'الحصص المحضورة'],
  'On-Time (Present)': ['À l’heure (Présent)', 'في الوقت (حاضر)'],
  'On-Time Arrivals': ['Arrivées à l’heure', 'حضور في الوقت'],
  'Late Arrivals': ['Retards', 'تأخيرات'],
  'Punctuality Rate': ['Taux de ponctualité', 'نسبة الالتزام بالوقت'],
  'Punctuality Score': ['Score de ponctualité', 'نقاط الالتزام بالوقت'],
  'Total Checked In': ['Total enregistrés', 'مجموع الحاضرين'],
  'Personal Check-in Records': ['Historique personnel de présence', 'سجل حضوري الشخصي'],
  'Attendance by Functional Bureau Role': ['Présence par poste du Bureau', 'الحضور حسب مناصب البيرو'],
  'Assigned Officer(s)': ['Responsable(s)', 'المسؤول(ين)'],
  'Performance': ['Performance', 'الأداء'],
  'Finalize List': ['Finaliser la liste', 'اختم القائمة'],
  'Physical Session Not Found': ['Séance introuvable', 'الحصة موش موجودة'],
  'No Physical Attendance Sessions Yet': ['Aucune séance présentielle pour le moment', 'ما فمّا حتى حصة حضورية لتوّا'],
  'New Attendance Status': ['Nouveau statut de présence', 'حالة الحضور الجديدة'],
  'Administrative Reason (Audit Trail) *': ['Motif administratif (Audit) *', 'السبب الإداري (التدقيق) *'],
  'Excused (0 XP)': ['Excusé (0 XP)', 'معذور (0 XP)'],
  'Absent (0 XP)': ['Absent (0 XP)', 'غايب (0 XP)'],

  // Profile, Auth & Notifications
  'Profile Picture': ['Photo de profil', 'صورة البروفايل'],
  'Profile Picture & Pass Photo': ['Photo de profil & Pass', 'صورة البروفايل والبطاقة'],
  'Upload a picture for your digital member badge': ['Importez une photo pour votre badge membre', 'ارفع صورة لبطاقة العضوية متاعك'],
  'Official 3D Cartoon Avatar Presets:': ['Avatars 3D officiels :', 'أفاتارات 3D جاهزة:'],
  'Or paste image URL:': ['Ou collez le lien d’une image :', 'ولا حط رابط صورة:'],
  'Update Profile Details': ['Mettre à jour le profil', 'حدّث معلومات البروفايل'],
  'Profile updated successfully!': ['Profil mis à jour avec succès !', 'تم تحديث البروفايل بنجاح!'],
  'Student ID': ['Matricule étudiant', 'رقم الطالب'],
  'Student ID *': ['Matricule étudiant *', 'رقم الطالب *'],
  'Student ID / Matricule *': ['Matricule étudiant *', 'رقم التسجيل *'],
  'Student Matricule (ISIMS) *': ['Matricule ISIMS *', 'رقم التسجيل ISIMS *'],
  'Field of Study': ['Filière d’études', 'الشعبة'],
  'Field of study': ['Filière d’études', 'الشعبة'],
  'Study Field / Level *': ['Filière / Niveau *', 'الشعبة / المستوى *'],
  'Academic Study Field / Speciality *': ['Filière / Spécialité *', 'الشعبة / الاختصاص *'],
  'Bio & Club Interests': ['Bio & Centres d’intérêt', 'نبذة واهتمامات النادي'],
  'Bio & Green Tech Motivation': ['Bio & Motivation Green Tech', 'نبذة والدافع للانضمام'],
  'Bio / Motivation (Optional)': ['Bio / Motivation (Facultatif)', 'نبذة / دافع (اختياري)'],
  'Skills & Club Pillars': ['Compétences & Piliers', 'المهارات ومحاور النادي'],
  'Skills & interests *': ['Compétences & intérêts *', 'المهارات والاهتمامات *'],
  'Your Skills & Strengths *': ['Vos compétences & points forts *', 'مهاراتك ونقاط قوتك *'],
  'Club Skills & Endorsement Badges': ['Compétences & Badges du Club', 'مهارات وأوسمة النادي'],
  'Endorsed Club Skills & Badges': ['Compétences & Badges validés', 'المهارات والأوسمة المعتمدة'],
  'Automated Email & Notification Channels': ['Canaux e-mail & notifications automatiques', 'قنوات الإيميل والإشعارات الأوتوماتيكية'],
  'Fine-tune transactional email deliveries sent to your registered address.': [
    'Personnalisez les e-mails envoyés à votre adresse enregistrée.',
    'تحكّم في الإيميلات اللي توصلك على بريدك المسجّل.',
  ],
  'Meeting Reminders': ['Rappels de réunions', 'تذكير بالاجتماعات'],
  '48h advance, 08:00 AM meeting day & 1h urgent notice.': ['48h avant, 08h00 le jour J et 1h avant.', 'قبل 48 ساعة، 08:00 نهار الاجتماع وقبل ساعة.'],
  'Task Assignments': ['Attribution des tâches', 'إسناد المهام'],
  'Instant alerts when tasks are assigned, verified, or rejected.': ['Alertes instantanées lors d’attribution ou validation.', 'تنبيهات فورية كي تتسندلك مهمة ولا تتراجع.'],
  'Club Events': ['Événements du Club', 'تظاهرات النادي'],
  'Updates on climate summits, green tech workshops & schedules.': ['Actualités des ateliers, sommets et plannings.', 'أخبار الورشات والتظاهرات والروزنامة.'],
  'Official Announcements': ['Annonces Officielles', 'الإعلانات الرسمية'],
  'Crucial club announcements and executive updates.': ['Annonces importantes et communications du bureau.', 'الإعلانات الهامة وأخبار البيرو.'],
  'Select Language': ['Choisir la langue', 'اختار اللغة'],
  'Language:': ['Langue :', 'اللغة:'],
  'No Notifications': ['Aucune notification', 'ما فمّا حتى إشعار'],
  'Pending Administrator Verification': ['En attente de validation administrateur', 'في انتظار موافقة الإدارة'],
  'Application received': ['Candidature reçue', 'تم استلام طلبك'],
  'Check your inbox': ['Vérifiez votre boîte de réception', 'ثبّت في الـ Email متاعك'],
  'Reset your password': ['Réinitialiser votre mot de passe', 'بدّل كلمة السر'],
  'Password *': ['Mot de passe *', 'كلمة السر *'],
  'Confirm password *': ['Confirmer le mot de passe *', 'أكّد كلمة السر *'],
  'Preferred unit *': ['Département souhaité *', 'القسم المفضّل *'],
  'Department Interested In': ['Département souhaité', 'القسم اللي تحب تدخل فيه'],
  'or apply with email': ['ou s’inscrire par e-mail', 'ولا سجّل بالـ Email'],

  // Admin Governance, Roles, Audit Logs, Health & Email Center
  'Management & Governance': ['Gestion & Gouvernance', 'الإدارة والحوكمة'],
  'Manage roles, member approvals, attendance, and activity history': ['Gérez les rôles, validations, présences et l’historique', 'تصرّف في الأدوار، موافقات الأعضاء، الحضور وسجل النشاط'],
  'Bureau Mandates & Member Roles': ['Mandats du Bureau & Rôles des Membres', 'مناصب البيرو وأدوار الأعضاء'],
  'Assign students to the 12 bureau positions and manage workspace permissions.': [
    'Assignez les étudiants aux 12 postes du bureau et gérez les permissions.',
    'عيّن الطلبة في الـ 12 منصب متاع البيرو وتصرّف في الصلاحيات.',
  ],
  'Manage Roles': ['Gérer les rôles', 'تسيير الأدوار'],
  'Bureau Roles': ['Rôles du Bureau', 'أدوار البيرو'],
  'User Roles': ['Rôles Utilisateurs', 'أدوار المستخدمين'],
  'Audit Logs & Undo': ['Journal d’audit & Annulation', 'سجل التغييرات والتراجع'],
  'Activity & Audit Logs': ['Journal d’activité & Audit', 'سجل النشاط والتدقيق'],
  'History & 1-click rollback': ['Historique & retour en 1 clic', 'السجل والتراجع بـ كليك واحدة'],
  'Restore archived records': ['Restaurer les archives', 'استرجاع المحذوفات'],
  'Approvals, role assignments, and audit history': ['Validations, rôles et historique d’audit', 'الموافقات، تعيين الأدوار وسجل التدقيق'],
  'Database, storage & email status': ['État base de données, stockage & e-mail', 'حالة قاعدة البيانات، التخزين والإيميل'],
  'Healthy': ['Opérationnel', 'سليم ويخدم'],
  'Overall Status': ['État global', 'الحالة العامة'],
  'All systems passing probes': ['Tous les systèmes sont opérationnels', 'الأنظمة الكل تخدم مريقلة'],
  'Zero Critical Incidents': ['Zéro incident critique', 'صفر مشاكل خطيرة'],
  'Email Infrastructure': ['Infrastructure E-mail', 'نظام الإيميلات'],
  'Email Dispatcher': ['Moteur d’envoi E-mail', 'مرسل الإيميلات'],
  'Email Queue': ['File d’attente E-mail', 'قائمة انتظار الإيميلات'],
  'Delivered Emails': ['E-mails livrés', 'إيميلات وصلت'],
  'Failed Deliveries': ['Échecs d’envoi', 'إيميلات فشل إرسالها'],
  'Pending Reminders': ['Rappels en attente', 'تذكيرات في الانتظار'],
  'Send Test Dispatch': ['Envoyer un test', 'ابعث إيميل تجربة'],
  'Send Test Transactional Email': ['Envoyer un e-mail de test', 'ابعث إيميل تجريبي'],
  'Test Transactional Email Dispatch': ['Tester l’envoi d’e-mails', 'جرّب إرسال الإيميل'],
  'Recipient Email': ['E-mail destinataire', 'بريد المستلم'],
  'Email Delivery Audit Trail': ['Journal d’envoi des e-mails', 'سجل إرسال الإيميلات'],
  'Scheduled Email Reminders Queue': ['File des rappels programmés', 'قائمة التذكيرات المبرمجة'],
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
  '-- Choose registered student --': ['-- Choisir un étudiant inscrit --', '-- اختار طالب مسجّل --'],
  'Access Restricted': ['Accès restreint', 'دخول محدود'],
  'Administrator access required': ['Accès administrateur requis', 'لازم صلاحية أدمن'],
  'Joined Date': ['Date d’inscription', 'تاريخ الانضمام'],
  'Recorded Administrative Actions': ['Actions administratives enregistrées', 'الإجراءات الإدارية المسجّلة'],
  'View History': ['Voir l’historique', 'شوف السجل'],
  'Loading audit records...': ['Chargement du journal...', 'قاعد يحمّل السجل...'],
  'No recent actions logged.': ['Aucune action récente enregistrée.', 'ما فمّاش عمليات مسجّلة مؤخراً.'],

  // Meetings & AI Summary
  'Appears on the Calendar as a Draft until you confirm & publish to the chosen audience': [
    'Apparaît sur le calendrier en brouillon jusqu’à confirmation et publication',
    'يظهر في الروزنامة كمسودّة حتى تثبّتو وتنشرو للأعضاء المعنيين',
  ],
  'Add Meeting Recording': ['Ajouter un enregistrement', 'زيد تسجيل الاجتماع'],
  'Upload File': ['Importer un fichier', 'ارفع ملف'],
  'Google Drive Import': ['Importer via Google Drive', 'رابط Google Drive'],
  'Save & Attach Recording': ['Enregistrer et joindre', 'سجّل وأرفق التسجيل'],
  'Meeting Title *': ['Titre de la réunion *', 'عنوان الاجتماع *'],
  'Meeting title *': ['Titre de la réunion *', 'عنوان الاجتماع *'],
  'Meeting Agenda & Topics': ['Ordre du jour & Sujets', 'جدول الأعمال والمواضيع'],
  'Agenda notes (optional)': ['Notes d’ordre du jour (facultatif)', 'ملاحظات جدول الأعمال (اختياري)'],
  'Who can view this meeting': ['Qui peut voir cette réunion', 'شكون ينجم يرى هذا الاجتماع'],
  'Visibility': ['Visibilité', 'الظهور'],
  'Club-Wide': ['Tout le Club', 'النادي الكل'],
  'Department Only': ['Département uniquement', 'القسم فقط'],
  'Department only': ['Département uniquement', 'القسم فقط'],
  'Restricted / Invite Only': ['Restreint / Sur invitation', 'محدود / بدعوة فقط'],
  'Confidential Bureau': ['Bureau confidentiel', 'سرّي للبيرو'],
  'Join Google Meet': ['Rejoindre Google Meet', 'ادخل Google Meet'],
  'Launch Google Meet': ['Lancer Google Meet', 'حلّ Google Meet'],
  'Delete Meeting': ['Supprimer la réunion', 'فسّخ الاجتماع'],
  'Edit Meeting': ['Modifier la réunion', 'عدّل الاجتماع'],
  'No meetings found': ['Aucune réunion trouvée', 'ما فمّا حتى اجتماع'],
  'Meeting Not Found': ['Réunion introuvable', 'الاجتماع موش موجود'],
  'Overview & Agenda': ['Aperçu & Ordre du jour', 'نظرة عامة وجدول الأعمال'],
  'Recording Player': ['Lecteur d’enregistrement', 'مشغّل التسجيل'],
  'Smart Transcript': ['Transcription intelligente', 'النص المكتوب الذكي'],
  'Searchable Transcript': ['Transcription consultable', 'نص قابل للبحث'],
  'AI Meeting Summary': ['Résumé IA de la réunion', 'ملخّص الذكاء الاصطناعي'],
  'AI Executive Briefing': ['Synthèse Exécutive IA', 'ملخّص تنفيذي بالذكاء الاصطناعي'],
  'Decisions & Tasks': ['Décisions & Tâches', 'القرارات والمهام'],
  'With Recording': ['Avec enregistrement', 'مع تسجيل'],
  'With Transcript': ['Avec transcription', 'مع نص مكتوب'],
  'No recording uploaded yet': ['Aucun enregistrement importé', 'ما ترفعش تسجيل لتوّا'],
  'Recording Available': ['Enregistrement disponible', 'التسجيل متوفّر'],
  'Convert to Real Task': ['Convertir en tâche', 'حوّلها لمهمة'],
  'Convert to Hub Task': ['Convertir en tâche du Hub', 'حوّلها لمهمة في المنصة'],
  'Organizer': ['Organisateur', 'المنظّم'],
  'Organizer:': ['Organisateur :', 'المنظّم:'],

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

  // New Modular Profile, Onboarding Wizard & ISIMS Specialty Picker
  '3ZERO Campus Club ISIMS · Digital Passport': ['3ZERO Campus Club ISIMS · Passeport Numérique', 'نادي 3ZERO ISIMS · جواز العضو الرقمي'],
  'Member Profile & Credentials': ['Profil Membre & Identifiants', 'ملف العضو وبياناته'],
  'Guided Setup': ['Configuration guidée', 'إعداد خطوة بخطوة'],
  'Profile Completeness': ['Complétude du profil', 'اكتمال الملف الشخصي'],
  'Complete now': ['Compléter maintenant', 'كمّل توّا'],
  'Your 3ZERO member passport is 100% complete!': ['Votre passeport membre 3ZERO est complet à 100 % !', 'ملفك الشخصي في 3ZERO مكتمل 100%!'],
  'Identity & Photo': ['Identité & Photo', 'الهوية والصورة'],
  'ISIMS Specialty': ['Spécialité ISIMS', 'شعبة ISIMS'],
  'Club & Skills': ['Club & Compétences', 'النادي والمهارات'],
  'Settings': ['Paramètres', 'الإعدادات'],
  'Part 1 — Identity, Contact & Photo': ['Partie 1 — Identité, Contact & Photo', 'الجزء 1 — الهوية، الهاتف والصورة'],
  'Update your personal details and profile avatar independently.': ['Modifiez vos informations personnelles et votre photo indépendamment.', 'بدّل معلوماتك الشخصية وتصويرتك وحدها بكل سهولة.'],
  'Phone / WhatsApp Number': ['Téléphone / WhatsApp', 'رقم الهاتف / واتساب'],
  'Phone / WhatsApp (Recommended)': ['Téléphone / WhatsApp (Recommandé)', 'رقم الهاتف / واتساب (مستحب)'],
  'Phone / WhatsApp': ['Téléphone / WhatsApp', 'الهاتف / واتساب'],
  'Live Cloud Storage': ['Stockage Cloud en direct', 'تخزين سحابي مباشر'],
  'Save Identity': ['Enregistrer l’identité', 'احفظ الهوية'],
  'Part 2 — ISIMS Sfax Academic Track': ['Partie 2 — Parcours Académique ISIMS Sfax', 'الجزء 2 — المسار الأكاديمي في ISIMS صفاقس'],
  'Select your official cycle and specialty from ISIMS Sfax (isimsf.rnu.tn).': ['Sélectionnez votre cycle et spécialité officielle à l’ISIMS Sfax (isimsf.rnu.tn).', 'اختار المسلك والشعبة الرسمية متاعك في ISIMS صفاقس (isimsf.rnu.tn).'],
  'ISIMS Sfax Official Programs': ['Formations Officielles ISIMS Sfax', 'الشعب الرسمية في ISIMS صفاقس'],
  'Save ISIMS Specialty': ['Enregistrer la spécialité', 'احفظ الشعبة'],
  'Part 3 — Club Unit, Skills & Links': ['Partie 3 — Unité, Compétences & Liens', 'الجزء 3 — القسم، المهارات والروابط'],
  'Customize your club department, 3ZERO pillars, skills, availability, and portfolio links.': ['Personnalisez votre département, piliers 3ZERO, compétences, disponibilité et liens.', 'اختار القسم، ركائز 3ZERO، مهاراتك، وقت فراغك وروابطك.'],
  'Preferred Club Department': ['Département souhaité', 'القسم المفضّل في النادي'],
  '3ZERO Impact Pillars': ['Piliers d’Impact 3ZERO', 'ركائز 3ZERO'],
  '3ZERO Impact Pillars You Care About': ['Piliers 3ZERO qui vous inspirent', 'ركائز 3ZERO اللي تهمّك'],
  'Weekly Availability': ['Disponibilité hebdomadaire', 'الوقت المتاح أسبوعياً'],
  'Weekly availability': ['Disponibilité hebdomadaire', 'الوقت المتاح أسبوعياً'],
  'Club Skills & Strengths *': ['Compétences & Atouts *', 'المهارات ونقاط القوة *'],
  'Save Club Profile': ['Enregistrer le profil club', 'احفظ ملف النادي'],
  '3ZERO Digital Passport Setup': ['Configuration du Passeport 3ZERO', 'إعداد جواز 3ZERO الرقمي'],
  'Step 1 — Identity & Profile Photo': ['Étape 1 — Identité & Photo de profil', 'الخطوة 1 — الهوية وصورة الملف'],
  'Step 2 — Your ISIMS Academic Specialty': ['Étape 2 — Votre Spécialité ISIMS', 'الخطوة 2 — شعبتك في ISIMS'],
  'Step 3 — Club Unit & 3ZERO Commitment': ['Étape 3 — Unité du Club & Engagement 3ZERO', 'الخطوة 3 — القسم والتزامك في 3ZERO'],
  'Step 4 — Skills, Motivation & Links': ['Étape 4 — Compétences, Motivation & Liens', 'الخطوة 4 — المهارات، الدافع والروابط'],
  'ISIMS Track': ['Filière ISIMS', 'شعبة ISIMS'],
  'Club & Pillars': ['Club & Piliers', 'النادي والركائز'],
  'Skills & Links': ['Compétences & Liens', 'المهارات والروابط'],
  'Previous': ['Précédent', 'السابق'],
  'Next Step': ['Étape suivante', 'الخطوة التالية'],
  'Continue': ['Continuer', 'واصل'],
  'Account': ['Compte', 'الحساب'],
  'Preferred club unit *': ['Unité souhaitée *', 'القسم المفضّل *'],
  '3ZERO Pillars': ['Piliers 3ZERO', 'ركائز 3ZERO'],
  'Short motivation (optional)': ['Courte motivation (facultatif)', 'دافع قصير (اختياري)'],
  'Upload Photo': ['Téléverser une photo', 'ارفع تصويرة'],
  'Or pick an official 3D Club Avatar:': ['Ou choisissez un avatar 3D officiel du club :', 'ولا اختار أفاتار 3D رسمي متاع النادي:'],
  '2–4 hours / week': ['2–4 heures / semaine', '2–4 سوايع / جمعة'],
  '4–6 hours / week': ['4–6 heures / semaine', '4–6 سوايع / جمعة'],
  '6+ hours / week': ['6+ heures / semaine', 'أكثر من 6 سوايع / جمعة'],
  'Events & Weekends': ['Événements & Week-ends', 'التظاهرات والويكاند'],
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
    regex: /^(\d+)\s+chapter units$/i,
    fr: (_, n) => `${n} unités du club`,
    ar: (_, n) => `${n} أقسام ناشطة`,
  },
  {
    regex: /^(\d+)\s+shared files$/i,
    fr: (_, n) => `${n} fichiers partagés`,
    ar: (_, n) => `${n} ملفات مشتركة`,
  },
  {
    regex: /^(\d+)\s+active members$/i,
    fr: (_, n) => `${n} membres actifs`,
    ar: (_, n) => `${n} أعضاء ناشطين`,
  },
  {
    regex: /^(\d+)\s+pending review$/i,
    fr: (_, n) => `${n} en attente`,
    ar: (_, n) => `${n} في انتظار المراجعة`,
  },
  {
    regex: /^(\d+)\s+members?$/i,
    fr: (_, n) => `${n} membre${n === '1' ? '' : 's'}`,
    ar: (_, n) => `${n} أعضاء`,
  },
  {
    regex: /^(\d+)\s+projects?$/i,
    fr: (_, n) => `${n} projet${n === '1' ? '' : 's'}`,
    ar: (_, n) => `${n} مشاريع`,
  },
  {
    regex: /^(\d+)\s+meetings?$/i,
    fr: (_, n) => `${n} réunion${n === '1' ? '' : 's'}`,
    ar: (_, n) => `${n} اجتماعات`,
  },
  {
    regex: /^(\d+)\s+tasks?$/i,
    fr: (_, n) => `${n} tâche${n === '1' ? '' : 's'}`,
    ar: (_, n) => `${n} مهام`,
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
  {
    regex: /^(\d+) of (\d+) sprint milestones completed$/i,
    fr: (_, a, b) => `${a} sur ${b} étapes terminées`,
    ar: (_, a, b) => `${a} من ${b} مراحل مكتملة`,
  },
  {
    regex: /^(\d+)% remaining$/i,
    fr: (_, p) => `${p}% restant`,
    ar: (_, p) => `مازال ${p}%`,
  },
  {
    regex: /^Out of (\d+) total$/i,
    fr: (_, n) => `Sur ${n} au total`,
    ar: (_, n) => `من مجموع ${n}`,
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
  'Search by name, matricule, or study field...': [
    'Rechercher par nom, matricule ou filière...',
    'لوّج بالاسم، رقم الطالب، ولا الشعبة...',
  ],
  'e.g. IoT Solar Monitoring Workshop': ['ex. Atelier IoT Solaire', 'مثال: ورشة IoT الطاقة الشمسية'],
  'e.g. Best date for the IoT Solar Workshop?': ['ex. Meilleure date pour l’atelier IoT ?', 'مثال: أحسن نهار لورشة الـ IoT؟'],
  'Who presented this session?': ['Qui a animé cette séance ?', 'شكون قدّم هذه الحصة؟'],
  'Search tasks...': ['Rechercher une tâche...', 'لوّج على مهمة...'],
  'Search meetings...': ['Rechercher une réunion...', 'لوّج على اجتماع...'],
  'Search documents...': ['Rechercher un document...', 'لوّج على وثيقة...'],
};

const LOWER_PLACEHOLDER_MAP = new Map<string, TranslationPair>();
for (const [k, v] of Object.entries(PLACEHOLDER_MAP)) {
  LOWER_PLACEHOLDER_MAP.set(k.trim().toLowerCase(), v);
}

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'SVG', 'PATH', 'TEXTAREA']);

function translateString(raw: string, locale: Locale): string | null {
  if (locale === 'en') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 240) return null;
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
