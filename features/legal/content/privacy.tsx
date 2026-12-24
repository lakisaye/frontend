import { A, H3, List, P, Table, ToFill } from "../components/blocks";
import { BRAND, type LegalDocumentData } from "../constants";

/** Politique de confidentialité (modèle : droit de la RDC + RGPD complet). */
export const PRIVACY: LegalDocumentData = {
    kind: "privacy",
    title: "Politique de confidentialité",
    summary:
        `Quelles données ${BRAND} collecte, pourquoi, combien de temps nous les gardons, avec qui elles sont ` +
        "partagées et comment exercer vos droits.",
    sections: [
        {
            id: "responsable",
            title: "Qui est responsable de vos données",
            content: (
                <>
                    <P>
                        Le responsable du traitement est <ToFill>[raison sociale]</ToFill>, <ToFill>[adresse complète]</ToFill>{" "}
                        (ci-après « nous »). Pour toute question sur vos données, écrivez à{" "}
                        <ToFill>[privacy@domaine]</ToFill>.
                    </P>
                    <P>
                        Cette politique applique la réglementation congolaise sur la protection des données
                        personnelles et, pour toutes les personnes, quel que soit leur pays, le niveau de protection du
                        Règlement général sur la protection des données de l&apos;Union européenne (RGPD).
                    </P>
                </>
            ),
        },
        {
            id: "donnees",
            title: "Les données que nous collectons",
            content: (
                <>
                    <H3>Données que vous nous donnez</H3>
                    <List
                        items={[
                            <><strong>Compte</strong> : nom d&apos;utilisateur, adresse e-mail, mot de passe (stocké uniquement sous forme chiffrée irréversible), date et version des conditions acceptées.</>,
                            <><strong>Profil</strong> : prénom, nom, titre, présentation, localisation, photo, compétences et liens que vous choisissez d&apos;ajouter.</>,
                            <><strong>Accueil (onboarding)</strong> : type de compte (développeur, informaticien, entrepreneur), domaines informatiques, niveau d&apos;expérience, ce que vous recherchez, disponibilité.</>,
                            <><strong>Entreprise et besoins</strong> : nom, secteur, taille, site web et localisation de l&apos;entreprise ; besoins de projet (objectifs, mode de collaboration, délai).</>,
                            <><strong>Contenus et activité</strong> : publications, commentaires, réactions, abonnements, communautés, questions-réponses, projets, API publiées, avis, discussions et collections.</>,
                            <><strong>Messages privés</strong> : leur texte, leurs fichiers joints, leurs réactions, leur date et leur état de lecture, ainsi que la composition des groupes privés. Ils ne sont visibles que des participants ; une personne ajoutée à un groupe en voit tout l&apos;historique. Si un participant signale un message, l&apos;équipe de modération reçoit une copie de ce seul message et accède à ses fichiers. Les messages des <strong>salons d&apos;un collectif</strong> sont visibles de tous ses membres, présents et futurs ; l&apos;équipe du collectif peut les retirer.</>,
                        ]}
                    />
                    <H3>Données créées par l&apos;utilisation du service</H3>
                    <List
                        items={[
                            "Données de connexion et de sécurité : session, adresse IP, type de navigateur, dates de connexion, codes de vérification envoyés par e-mail (valables 15 minutes).",
                            "Notifications générées par l'activité de votre réseau.",
                        ]}
                    />
                    <P>
                        Nous ne collectons pas de données sensibles (santé, opinions politiques, religion…) : ne les
                        indiquez pas dans votre profil ou vos publications.
                    </P>
                </>
            ),
        },
        {
            id: "finalites",
            title: "Pourquoi nous les utilisons",
            content: (
                <Table
                    head={["Finalité", "Base légale"]}
                    rows={[
                        ["Créer et gérer votre compte, vérifier votre e-mail, vous connecter", "Exécution du contrat (conditions d'utilisation)"],
                        ["Afficher votre profil, vos contenus et votre réseau ; mettre en relation développeurs et entrepreneurs", "Exécution du contrat"],
                        ["Vous envoyer les e-mails indispensables (codes, sécurité, changement des conditions)", "Exécution du contrat"],
                        ["Sécuriser la plateforme, prévenir la fraude et les abus, modérer les contenus signalés", "Intérêt légitime"],
                        ["Améliorer la plateforme à partir de statistiques agrégées", "Intérêt légitime"],
                        ["Répondre aux demandes des autorités et conserver les preuves exigées par la loi", "Obligation légale"],
                    ]}
                />
            ),
        },
        {
            id: "visibilite",
            title: "Ce qui est visible par les autres",
            content: (
                <>
                    <P>
                        {BRAND} est un réseau social : votre profil public (nom, titre, photo, présentation, compétences,
                        entreprise), vos publications et vos contributions publiques sont visibles par les autres
                        membres et peuvent l&apos;être par des visiteurs non connectés.
                    </P>
                    <P>
                        Votre adresse e-mail, votre mot de passe, vos données de connexion et vos besoins de projet ne
                        sont jamais affichés publiquement.
                    </P>
                </>
            ),
        },
        {
            id: "destinataires",
            title: "Avec qui nous les partageons",
            content: (
                <>
                    <P>Nous ne vendons jamais vos données. Elles ne sont transmises qu&apos;à :</P>
                    <List
                        items={[
                            <>notre hébergeur : <ToFill>[nom et pays de l&apos;hébergeur]</ToFill> ;</>,
                            <>notre prestataire d&apos;envoi d&apos;e-mails : <ToFill>[nom et pays du prestataire]</ToFill> ;</>,
                            "les autorités administratives ou judiciaires, uniquement sur demande légale.",
                        ]}
                    />
                    <P>
                        Ces prestataires agissent sur nos instructions, sont tenus à la confidentialité et n&apos;utilisent
                        pas vos données pour leur propre compte.
                    </P>
                </>
            ),
        },
        {
            id: "transferts",
            title: "Transferts hors de votre pays",
            content: (
                <P>
                    Vos données peuvent être hébergées ou traitées hors de la RDC ou de l&apos;Union européenne{" "}
                    (<ToFill>[pays concernés]</ToFill>). Dans ce cas, nous encadrons le transfert par des garanties
                    appropriées, notamment les clauses contractuelles types de la Commission européenne, et vous
                    pouvez nous en demander une copie.
                </P>
            ),
        },
        {
            id: "conservation",
            title: "Combien de temps nous les gardons",
            content: (
                <Table
                    head={["Données", "Durée de conservation"]}
                    rows={[
                        ["Compte, profil, contenus", "Tant que le compte est actif. Invisibles dès la fermeture du compte, puis effacés 30 jours plus tard. Vous reconnecter pendant ce délai annule la suppression."],
                        ["Compte jamais confirmé (e-mail non vérifié)", "Supprimé au bout de 30 jours."],
                        ["Codes de vérification et de réinitialisation", "15 minutes, puis inutilisables."],
                        ["Journaux de connexion et de sécurité", "12 mois."],
                        ["Preuve d'acceptation des conditions", "Durée du compte, puis 5 ans (prescription des actions en justice)."],
                        ["Messages privés et salons", "Jusqu'à la suppression du compte de leur auteur, ou du salon et du collectif qui les contiennent. Un message supprimé est effacé aussitôt, avec ses fichiers ; s'il a été signalé, la modération en conserve une copie."],
                        ["Contenus signalés et décisions de modération", "Durée nécessaire au traitement, puis 12 mois."],
                    ]}
                />
            ),
        },
        {
            id: "droits",
            title: "Vos droits",
            content: (
                <>
                    <P>Vous disposez à tout moment des droits suivants sur vos données :</P>
                    <List
                        items={[
                            <><strong>Accès</strong> : obtenir une copie de vos données.</>,
                            <><strong>Rectification</strong> : corriger des données inexactes (la plupart sont modifiables directement dans votre profil et vos paramètres).</>,
                            <><strong>Effacement</strong> : supprimer votre compte et vos données, depuis Paramètres, « Supprimer mon compte ».</>,
                            <><strong>Portabilité</strong> : recevoir vos données dans un format structuré et lisible par machine.</>,
                            <><strong>Opposition</strong> : vous opposer aux traitements fondés sur notre intérêt légitime.</>,
                            <><strong>Limitation</strong> : demander le gel temporaire d&apos;un traitement, par exemple pendant une contestation.</>,
                            <><strong>Directives post-mortem</strong> : indiquer ce que deviennent vos données après votre décès.</>,
                        ]}
                    />
                    <P>
                        Pour exercer ces droits, écrivez à <ToFill>[privacy@domaine]</ToFill> depuis l&apos;adresse de votre
                        compte. Nous répondons dans un délai d&apos;un mois, gratuitement. Si vous n&apos;êtes pas satisfait de
                        notre réponse, vous pouvez saisir l&apos;autorité de protection des données de votre pays (en RDC,
                        l&apos;autorité compétente en matière de données personnelles ; dans l&apos;Union européenne, l&apos;autorité
                        de votre pays de résidence, par exemple la CNIL en France).
                    </P>
                </>
            ),
        },
        {
            id: "cookies",
            title: "Cookies et stockage dans le navigateur",
            content: (
                <>
                    <P>
                        {BRAND} n&apos;utilise <strong>aucun cookie publicitaire ni outil de mesure d&apos;audience</strong>.
                        Seuls des cookies strictement nécessaires sont déposés ; ils ne demandent pas votre consentement :
                    </P>
                    <Table
                        head={["Nom", "Rôle", "Durée"]}
                        rows={[
                            ["sessionid", "Vous garder connecté", "Fin de la session de navigation, ou jusqu'à 90 jours si vous cochez « Se souvenir de moi »"],
                            ["csrftoken", "Protéger les formulaires contre les requêtes frauduleuses", "1 an"],
                        ]}
                    />
                    <P>
                        Pendant l&apos;inscription et la réinitialisation du mot de passe, le navigateur garde aussi
                        temporairement votre e-mail dans son stockage de session, effacé à la fermeture de l&apos;onglet.
                    </P>
                </>
            ),
        },
        {
            id: "securite",
            title: "Sécurité",
            content: (
                <List
                    items={[
                        "Connexions chiffrées (HTTPS) et mots de passe stockés sous forme chiffrée irréversible.",
                        "Vérification de l'adresse e-mail par code, limité à 3 essais et 15 minutes.",
                        "Accès aux données réservé aux personnes qui en ont besoin, et journalisé.",
                        "En cas de violation de données présentant un risque pour vous, nous prévenons l'autorité compétente et, si nécessaire, les personnes concernées.",
                    ]}
                />
            ),
        },
        {
            id: "mineurs",
            title: "Mineurs",
            content: (
                <P>
                    {BRAND} est réservé aux personnes de 16 ans et plus. Si vous apprenez qu&apos;un enfant plus jeune a
                    créé un compte, contactez-nous : nous le supprimerons.
                </P>
            ),
        },
        {
            id: "modifications",
            title: "Modifications de cette politique",
            content: (
                <P>
                    Nous pouvons mettre à jour cette politique. La date et la version en vigueur figurent en haut de
                    la page ; en cas de changement important, nous vous prévenons par e-mail ou notification. Voir
                    aussi nos <A href="/terms">conditions d&apos;utilisation</A>.
                </P>
            ),
        },
    ],
};
