/* ZidStep plan families: one data model for launch.html, business.html and enterprise.html.
   Values come from the proposed pricing tables (MAD). Every text is { fr, en }.
   Cell values: Y = included, N = not available, otherwise a { fr, en } text.
   Prices are proposed and stay out of public pages; plans.js only shows them in the internal preview. */
(function () {
  'use strict';
  const Y = true, N = false;
  const t = (fr, en = fr) => ({ fr, en });

  // rows delivered by professional partners carry this qualification next to them
  const PARTNER = t('Assuré par un partenaire qualifié, selon éligibilité et volume de travail',
    'Provided by a qualified partner, subject to eligibility and workload limits');

  window.ZS_PLANS = {
    launch: {
      name: 'Launch',
      art: 'one',
      eyebrow: t('Launch · créer votre société', 'Launch · start your company'),
      headline: t('Créez votre société au Maroc.', 'Start your company in Morocco.'),
      audience: t(
        "Vous créez votre première société ou vous passez du statut de freelance à une entreprise immatriculée ? Nous vous aidons à préparer vos documents, à suivre votre dossier et à gérer vos premières factures.",
        'Starting your first company or turning freelance work into a registered business? Get help preparing documents, tracking your application and managing your first invoices.'),
      steps: [t('Préparez vos documents', 'Prepare your documents'), t('Suivez votre immatriculation', 'Follow your registration'), t('Demandez votre compte professionnel', 'Apply for a business account')],
      compareHeading: t("De quel niveau d'accompagnement avez-vous besoin ?", 'How much support do you need?'),
      terms: t(
        "Toutes les formules Launch sont soumises à un engagement de 12 mois. Les frais administratifs officiels sont facturés à part. Les services professionnels sont assurés par des partenaires qualifiés, selon éligibilité et volume de travail. La domiciliation est incluse dans Premium là où elle est disponible.",
        'All Launch plans have a 12-month commitment. Government charges are billed separately. Professional services are provided through qualified partners, subject to eligibility and workload limits. Domiciliation is included with Premium where available.'),
      action: 'start',
      cross: { href: 'business.html', text: t('Votre société est déjà immatriculée ?', 'Already registered?'), link: t('Découvrir Business', 'Explore Business') },
      tiers: [
        { name: 'Essential', fit: t("Pour les fondateurs seuls qui veulent de l'aide pour l'immatriculation et tiennent eux-mêmes leur comptabilité.", 'For solo founders who want help registering and plan to handle their own bookkeeping.'),
          highlights: [t('Création de société guidée', 'Guided company formation'), t('15 factures par mois', '15 invoices a month'), t('10 scans de reçus par mois', '10 receipt scans a month'), t('1 carte virtuelle', '1 virtual card')],
          price: { month: 300, total: 3600, year: 3300 } },
        { name: 'Plus', label: t('Pour la comptabilité courante', 'For ongoing bookkeeping'),
          fit: t('Pour les fondateurs qui veulent déléguer la comptabilité courante et les déclarations pour se concentrer sur leurs clients.', 'For founders who want help with routine bookkeeping and filings while they focus on customers.'),
          highlights: [t('100 factures par mois', '100 invoices a month'), t("Jusqu'à 30 écritures comptables par mois", 'Up to 30 bookkeeping entries a month'), t('Déclarations fiscales standard', 'Standard tax filings'), t('1 consultation juridique par trimestre', 'One legal consultation a quarter')],
          price: { month: 599, total: 7188, year: 6589 } },
        { name: 'Premium', fit: t("Pour les agences et petites équipes qui ont besoin d'un accompagnement sur la paie et d'un conseiller dédié.", 'For agencies and small teams that need payroll support and a dedicated advisor.'),
          highlights: [t('Facturation illimitée', 'Unlimited invoicing'), t("Jusqu'à 100 écritures comptables par mois", 'Up to 100 bookkeeping entries a month'), t("Paie pour jusqu'à 5 salariés", 'Payroll for up to 5 employees'), t('1 consultation juridique par mois', 'One legal consultation a month')],
          price: { month: 999, total: 11988, year: 10989 } }
      ],
      groups: [
        { name: t('Création de société', 'Company formation'), rows: [
          [t('Création de société guidée', 'Guided company creation'), [Y, Y, Y]],
          [t('Documents juridiques standard', 'Standard legal documents'), [Y, Y, Y]],
          [t('Aide aux formalités administratives', 'Administrative filing assistance'), [Y, Y, Y]],
          [t('Suivi du dossier', 'Application tracking'), [Y, Y, Y]],
          [t('Domiciliation de la société', 'Business domiciliation'), [t('En option', 'Add-on'), t('En option', 'Add-on'), t('Incluse là où elle est disponible', 'Included where available')]]
        ] },
        { name: t('Compte et cartes', 'Account and cards'), rows: [
          [t('Demande de compte professionnel', 'Business account application'), [Y, Y, Y]],
          [t('Cartes professionnelles physiques', 'Physical business cards'), [t('1'), t('1'), t('3')]],
          [t('Cartes virtuelles', 'Virtual cards'), [t('1'), t('5'), t('15')]]
        ] },
        { name: t('Factures, dépenses et documents', 'Invoices, expenses and documents'), rows: [
          [t('Factures par mois', 'Invoices per month'), [t('15'), t('100'), t('Illimitées', 'Unlimited')]],
          [t('Gestion des dépenses', 'Expense management'), [t('Essentielle', 'Basic'), t('Avancée', 'Advanced'), t('Avancée', 'Advanced')]],
          [t('Scan de reçus', 'Receipt scanning'), [t('10 par mois', '10/month'), t('50 par mois', '50/month'), t('200 par mois', '200/month')]],
          [t('Stockage de documents', 'Digital document storage'), [t('2 Go', '2 GB'), t('10 Go', '10 GB'), t('50 Go', '50 GB')]],
          [t('Assistant IA', 'AI business assistant'), [t('Limité', 'Limited'), t('Standard'), t('Avancé', 'Advanced')]]
        ] },
        { name: t('Comptabilité, fiscalité et juridique', 'Accounting, tax and legal'), rows: [
          [t('Rappels des échéances fiscales', 'Tax deadline reminders'), [Y, Y, Y]],
          [t('Tenue comptable', 'Bookkeeping support'), [N, t("Jusqu'à 30 écritures par mois", 'Up to 30 entries/month'), t("Jusqu'à 100 écritures par mois", 'Up to 100 entries/month')], PARTNER],
          [t('Déclarations fiscales', 'Tax declarations'), [N, t('Déclarations standard*', 'Standard filings*'), t('Déclarations standard*', 'Standard filings*')], PARTNER],
          [t('Consultations juridiques', 'Legal consultations'), [N, t('1 par trimestre', '1/quarter'), t('1 par mois', '1/month')], PARTNER],
          [t('Gestion de la paie', 'Payroll management'), [N, N, t("Jusqu'à 5 salariés", 'Up to 5 employees')], PARTNER],
          [t('Conseiller dédié', 'Dedicated advisor'), [N, N, Y]]
        ] },
        { name: t('Engagement', 'Commitment'), rows: [
          [t('Durée d’engagement', 'Commitment'), [t('12 mois', '12 months'), t('12 mois', '12 months'), t('12 mois', '12 months')]]
        ] }
      ],
      footnote: t('* Déclarations standard, assurées par des partenaires qualifiés selon éligibilité et volume de travail.', '* Standard filings, provided through qualified partners subject to eligibility and workload limits.')
    },

    business: {
      name: 'Business',
      art: 'silver',
      eyebrow: t('Business · gérer votre activité', 'Business · run your business'),
      headline: t('Gérez votre activité depuis un seul compte.', 'Run your business from one account.'),
      audience: t(
        "Vous exercez déjà comme freelance, auto-entrepreneur ou SARL ? Gérez vos factures clients, vos dépenses courantes et votre trésorerie au même endroit.",
        'Already trading as a freelancer, auto-entrepreneur or SARL? Manage client invoices, everyday spending and cash flow in one place.'),
      compareHeading: t('À quoi ressemble un mois type ?', 'What does a typical month look like?'),
      cue: t("Besoin de factures illimitées ? Commencez par Pro. Besoin qu'une personne approuve les paiements ? Choisissez Max.", 'Need unlimited invoices? Start with Pro. Need someone to approve payments? Choose Max.'),
      action: 'demo',
      cross: { href: 'enterprise.html', text: t('Besoin de budgets par département ?', 'Need budgets by department?'), link: t('Découvrir Enterprise', 'Explore Enterprise') },
      tiers: [
        { name: 'Free', fit: t("Pour les indépendants qui envoient jusqu'à cinq factures par mois.", 'For independent professionals who send up to five invoices a month.'),
          highlights: [t('1 utilisateur', 'One user'), t('5 factures par mois', 'Five invoices a month'), t('Catégorisation manuelle des dépenses', 'Manual expense categories'), t('Exports CSV', 'CSV exports')],
          price: { month: 0, year: 'free' } },
        { name: 'Pro', label: t('Pour une facturation régulière', 'For regular invoicing'),
          fit: t('Pour les entreprises qui facturent régulièrement et veulent automatiser les relances.', 'For businesses that invoice regularly and want to automate follow-ups.'),
          highlights: [t('3 utilisateurs', 'Three users'), t('Factures illimitées', 'Unlimited invoices'), t('Relances de paiement automatiques', 'Automatic payment reminders'), t('Prévision de trésorerie à 30 jours', '30-day cash-flow forecast')],
          price: { month: 99, year: 990 } },
        { name: 'Max', fit: t("Pour les équipes qui ont besoin de circuits d'approbation et d'une vision plus longue de leur trésorerie.", 'For teams that need approval workflows and a longer view of cash flow.'),
          highlights: [t('10 utilisateurs', 'Ten users'), t('Plafonds de dépenses avancés', 'Advanced spending limits'), t('Approbation des paiements', 'Payment approvals'), t('Prévision de trésorerie à 90 jours', '90-day cash-flow forecast')],
          price: { month: 249, year: 2490 } }
      ],
      groups: [
        { name: t('Compte et cartes', 'Account and cards'), rows: [
          [t('Demande de compte professionnel', 'Professional account application'), [Y, Y, Y]],
          [t('Cartes professionnelles physiques', 'Physical business cards'), [t('1'), t('1'), t('3')]],
          [t('Cartes virtuelles', 'Virtual cards'), [t('1'), t('5'), t('20')]],
          [t('Utilisateurs', 'Users'), [t('1'), t('3'), t('10')]],
          [t('Solde et opérations', 'Balance and transactions'), [Y, Y, Y]],
          [t('Notifications en temps réel', 'Real-time notifications'), [Y, Y, Y]]
        ] },
        { name: t('Factures et dépenses', 'Invoices and expenses'), rows: [
          [t('Factures par mois', 'Invoices per month'), [t('5'), t('Illimitées', 'Unlimited'), t('Illimitées', 'Unlimited')]],
          [t('Relances de paiement automatiques', 'Automated payment reminders'), [N, Y, Y]],
          [t('Catégorisation des dépenses', 'Expense categorization'), [t('Manuelle', 'Manual'), t('Automatique', 'Automatic'), t('Automatique', 'Automatic')]],
          [t('Scan de reçus', 'Receipt scanning'), [t('5 par mois', '5/month'), t('50 par mois', '50/month'), t('200 par mois', '200/month')]],
          [t('Gestion des abonnements', 'Subscription management'), [N, Y, Y]]
        ] },
        { name: t('Trésorerie et comptabilité', 'Cash flow and accounting'), rows: [
          [t('Tableau de bord financier', 'Financial dashboard'), [t('Essentiel', 'Basic'), t('Avancé', 'Advanced'), t('Avancé', 'Advanced')]],
          [t('Prévision de trésorerie', 'Cash-flow forecasting'), [N, t('30 jours', '30 days'), t('90 jours', '90 days')]],
          [t('Accès pour votre comptable', 'Accountant access'), [N, Y, Y]],
          [t('Exports comptables', 'Accounting exports'), [t('CSV'), t('CSV et Excel', 'CSV and Excel'), t('Intégrations avancées', 'Advanced integrations')]]
        ] },
        { name: t("Contrôles d'équipe", 'Team controls'), rows: [
          [t('Plafonds de dépenses des salariés', 'Employee spending limits'), [N, t('Essentiels', 'Basic'), t('Avancés', 'Advanced')]],
          [t("Circuits d'approbation des paiements", 'Payment approval workflows'), [N, N, Y]]
        ] },
        { name: t('Assistance', 'Assistance'), rows: [
          [t('Assistant financier IA', 'AI financial assistant'), [t('5 demandes par mois', '5 requests/month'), t('50 demandes par mois', '50 requests/month'), t('200 demandes par mois', '200 requests/month')]],
          [t('Support prioritaire', 'Priority support'), [N, Y, Y]]
        ] }
      ]
    },

    enterprise: {
      name: 'Enterprise',
      art: 'fan',
      eyebrow: t('Enterprise · piloter vos équipes', 'Enterprise · manage your teams'),
      headline: t("Donnez à chaque équipe un budget et un circuit d'approbation clair.", 'Give each team a budget and a clear approval process.'),
      audience: t(
        "Pour les PME marocaines où les salariés dépensent, les managers approuvent et la finance doit garder la trace de chaque décision. Fixez des budgets par département, contrôlez les dépenses et préparez les paiements fournisseurs et la paie.",
        'For Moroccan SMEs where employees spend, managers approve and finance teams need a record of every decision. Set departmental budgets, review expenses and prepare supplier and payroll payments.'),
      compareHeading: t("Combien de personnes ont besoin d'un accès ?", 'How many people need access?'),
      cue: t("Les effectifs indiqués sont des tailles d'entreprise conseillées. Les utilisateurs de la plateforme correspondent aux accès inclus.", 'Employee counts are suggested company sizes. Platform users are the seats included in each plan.'),
      prep: t(
        "ZidStep prépare les lots de paiements fournisseurs et de paie pour approbation. Leur exécution dépend de la banque partenaire et de vos validations : aucun salaire n'est versé automatiquement.",
        'ZidStep prepares supplier and payroll payment batches for approval. Executing them depends on the partner bank and on your sign-off: no salary is paid automatically.'),
      action: 'details',
      cross: { href: 'business.html', text: t("Vous avez seulement besoin de plafonds de cartes et d'approbation des paiements ?", 'Only need card limits and payment approvals?'), link: t('Découvrir Business Max', 'Explore Business Max') },
      tiers: [
        { name: 'Team', fit: t("Pour les entreprises de 5 à 20 salariés qui mettent en place leur premier circuit d'approbation.", 'For companies of 5–20 employees setting up their first approval process.'),
          highlights: [t('10 utilisateurs', '10 users'), t('3 départements', '3 departments'), t("2 niveaux d'approbation", '2 approval levels'), t('Prévision de trésorerie à 90 jours', '90-day cash-flow forecast')],
          price: { month: 499, year: 4990 } },
        { name: 'Scale', label: t('Pour les équipes multi-départements', 'For multi-department teams'),
          fit: t('Pour les entreprises de 20 à 75 salariés qui coordonnent plusieurs départements.', 'For companies of 20–75 employees coordinating several departments.'),
          highlights: [t('30 utilisateurs', '30 users'), t('10 départements', '10 departments'), t("5 niveaux d'approbation", '5 approval levels'), t("Jusqu'à 3 entités", 'Up to 3 entities')],
          price: { month: 999, year: 9990 } },
        { name: 'Corporate', fit: t("Pour les entreprises de plus de 75 salariés qui ont besoin d'intégrations sur mesure et de niveaux de service contractuels.", 'For companies of 75+ employees that need custom integrations and contractual service levels.'),
          highlights: [t("Nombre d'utilisateurs sur mesure", 'Custom user limits'), t('Intégration ERP sur mesure', 'Custom ERP integration'), t('Accès API avancé', 'Advanced API access'), t('Prévision de trésorerie à 365 jours', '365-day cash-flow forecast')],
          price: { month: 2499, from: true, year: 'custom' } }
      ],
      groups: [
        { name: t('Taille et accès', 'Size and access'), rows: [
          [t("Taille d'entreprise conseillée", 'Target company size'), [t('5 à 20 salariés', '5–20 employees'), t('20 à 75 salariés', '20–75 employees'), t('Plus de 75 salariés', '75+ employees')]],
          [t('Utilisateurs de la plateforme', 'Platform users'), [t('10'), t('30'), t('Sur mesure', 'Custom')]],
          [t('Cartes physiques salariés', 'Physical employee cards'), [t('5'), t('15'), t('Sur mesure', 'Custom')]],
          [t('Cartes virtuelles', 'Virtual cards'), [t('30'), t('100'), t('Sur mesure', 'Custom')]]
        ] },
        { name: t('Budgets et dépenses', 'Budgets and spending'), rows: [
          [t('Départements', 'Departments'), [t('3'), t('10'), t('Sur mesure', 'Custom')]],
          [t('Budgets par département', 'Departmental budgets'), [Y, Y, Y]],
          [t('Gestion des dépenses des salariés', 'Employee expense management'), [Y, Y, Y]],
          [t('Rapprochement des reçus', 'Receipt matching'), [Y, Y, Y]]
        ] },
        { name: t('Paiements et approbations', 'Payments and approvals'), rows: [
          [t('Gestion des fournisseurs', 'Supplier management'), [Y, Y, Y]],
          [t('Préparation des paiements groupés', 'Bulk payment preparation'), [Y, Y, Y]],
          [t('Préparation des paiements de paie', 'Payroll payment preparation'), [Y, Y, Y]],
          [t("Niveaux d'approbation", 'Approval levels'), [t('2'), t('5'), t('Sur mesure', 'Custom')]],
          [t("Piste d'audit", 'Audit trail'), [Y, Y, Y]]
        ] },
        { name: t('Pilotage et intégrations', 'Planning and integrations'), rows: [
          [t('Prévision de trésorerie', 'Cash-flow forecasting'), [t('90 jours', '90 days'), t('180 jours', '180 days'), t('365 jours', '365 days')]],
          [t("Détection d'anomalies financières", 'Financial anomaly detection'), [N, Y, Y]],
          [t('Intégration ERP', 'ERP integration'), [N, t('Standard'), t('Sur mesure', 'Custom')]],
          [t('Gestion multi-sociétés', 'Multi-company management'), [N, t('3 entités', '3 entities'), t('Sur mesure', 'Custom')]],
          [t('Accès API', 'API access'), [N, t('Limité', 'Limited'), t('Avancé', 'Advanced')]]
        ] },
        { name: t('Service', 'Service'), rows: [
          [t('Chargé de compte dédié', 'Dedicated account manager'), [N, Y, Y]],
          [t('Mise en route personnalisée', 'Custom onboarding'), [N, Y, Y]],
          [t('Niveaux de service contractuels', 'Contractual service levels'), [N, N, Y]]
        ] }
      ]
    }
  };
})();
