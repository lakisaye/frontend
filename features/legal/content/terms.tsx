import { A, H3, List, P, ToFill } from "../components/blocks";
import { BRAND, type LegalDocumentData } from "../constants";

/** Conditions générales d'utilisation (modèle, droit de la RDC). */
export const TERMS: LegalDocumentData = {
    kind: "terms",
    title: "Conditions d'utilisation",
    summary:
        `Les règles qui s'appliquent à toute personne utilisant ${BRAND} : votre compte, ce que vous publiez, ` +
        "le catalogue d'API et la manière dont nous faisons respecter ces règles.",
    sections: [
        {
            id: "objet",
            title: "Objet et acceptation",
            content: (
                <>
                    <P>
                        {BRAND} est un réseau social qui met en relation des développeurs et des entrepreneurs :
                        profils, publications, communautés, questions-réponses, projets et catalogue d&apos;API.
                        La plateforme est éditée par <ToFill>[raison sociale]</ToFill>, <ToFill>[forme juridique]</ToFill>{" "}
                        dont le siège est situé <ToFill>[adresse complète]</ToFill>, immatriculée au RCCM sous le
                        numéro <ToFill>[numéro RCCM]</ToFill> (ci-après « nous »).
                    </P>
                    <P>
                        En créant un compte, vous acceptez les présentes conditions ainsi que notre{" "}
                        <A href="/privacy">politique de confidentialité</A>. Cette acceptation est obligatoire :
                        sans elle, aucun compte ne peut être créé. Nous enregistrons la date et la version des
                        conditions que vous avez acceptées.
                    </P>
                </>
            ),
        },
        {
            id: "compte",
            title: "Votre compte",
            content: (
                <>
                    <List
                        items={[
                            <>Vous devez avoir au moins <strong>16 ans</strong> pour créer un compte.</>,
                            "Les informations fournies à l'inscription doivent être exactes. Une adresse e-mail valide est exigée : nous la vérifions par un code avant d'ouvrir le compte.",
                            "Un compte est personnel. Vous êtes responsable de la confidentialité de votre mot de passe et de toute activité réalisée depuis votre compte.",
                            "Ne vous faites pas passer pour une autre personne ou une autre organisation.",
                            "Si vous pensez que votre compte a été utilisé sans votre accord, changez votre mot de passe et contactez-nous sans attendre.",
                        ]}
                    />
                    <P>
                        Un compte peut représenter un développeur, un entrepreneur ou les deux. Les pages d&apos;entreprise
                        et d&apos;organisation sont gérées par leurs membres, qui garantissent avoir le droit de les représenter.
                    </P>
                </>
            ),
        },
        {
            id: "regles",
            title: "Règles de la communauté",
            content: (
                <>
                    <P>Pour que {BRAND} reste un espace utile et respectueux, il est interdit de publier ou de faire :</P>
                    <List
                        items={[
                            "des propos haineux, discriminatoires, menaçants ou du harcèlement ;",
                            "des contenus illégaux, violents, pornographiques ou portant atteinte à la vie privée d'autrui (dont la publication de données personnelles d'un tiers) ;",
                            "du spam, de la publicité non sollicitée, des arnaques ou des offres trompeuses (emplois, missions, investissements) ;",
                            "du code malveillant, des liens piégés ou toute tentative d'accès non autorisé à un système ;",
                            "la collecte automatisée de données (aspiration) sans notre accord écrit ;",
                            "toute action visant à perturber le fonctionnement de la plateforme ou à contourner ses limites techniques.",
                        ]}
                    />
                    <P>Chacun peut signaler un contenu ou un compte qui ne respecte pas ces règles.</P>
                </>
            ),
        },
        {
            id: "contenus",
            title: "Vos contenus",
            content: (
                <>
                    <P>
                        Vous restez propriétaire de ce que vous publiez (publications, commentaires, réponses, projets,
                        descriptions d&apos;API…). Vous garantissez disposer des droits nécessaires, notamment sur le code,
                        les images et les marques que vous partagez.
                    </P>
                    <P>
                        Vous nous accordez une licence non exclusive, gratuite et mondiale pour héberger, afficher et
                        diffuser ces contenus sur {BRAND}, uniquement pour faire fonctionner et promouvoir la plateforme.
                        Cette licence prend fin lorsque vous supprimez le contenu ou votre compte, sauf pour les copies
                        déjà partagées par d&apos;autres membres ou conservées pour des raisons légales.
                    </P>
                    <P>
                        Le code que vous partagez reste soumis à la licence que vous choisissez d&apos;indiquer ; à défaut,
                        les autres membres ne peuvent que le consulter.
                    </P>
                </>
            ),
        },
        {
            id: "api",
            title: "Catalogue d'API",
            content: (
                <>
                    <P>
                        Le catalogue référence des API publiées par les membres. {BRAND} n&apos;est pas l&apos;éditeur de ces
                        API : leur disponibilité, leur sécurité, leurs tarifs et leurs propres conditions relèvent de
                        leurs auteurs.
                    </P>
                    <List
                        items={[
                            "Si vous publiez une API, les informations doivent être exactes et vous devez être autorisé à la proposer.",
                            "Ne publiez jamais de clé secrète, de jeton ou de mot de passe dans une fiche, un exemple ou une discussion.",
                            "Les avis doivent refléter une expérience réelle : les faux avis et les avis sur vos propres API sont interdits.",
                        ]}
                    />
                </>
            ),
        },
        {
            id: "relations",
            title: "Relations entre membres",
            content: (
                <P>
                    {BRAND} facilite la mise en relation entre entrepreneurs et développeurs, mais n&apos;est partie à aucun
                    contrat conclu entre eux (mission, emploi, association). Vérifiez l&apos;identité et les références de
                    vos interlocuteurs et formalisez vos accords par écrit. Nous ne garantissons ni la qualité d&apos;une
                    prestation ni la solvabilité d&apos;un membre.
                </P>
            ),
        },
        {
            id: "moderation",
            title: "Modération, suspension et suppression",
            content: (
                <>
                    <P>
                        En cas de manquement à ces conditions, nous pouvons retirer un contenu, limiter certaines
                        fonctionnalités, suspendre ou fermer un compte. Sauf urgence ou obligation légale, nous vous
                        informons de la mesure et de son motif, et vous pouvez la contester en nous écrivant.
                    </P>
                    <P>
                        Vous pouvez fermer votre compte à tout moment en nous contactant. Les conséquences sur vos
                        données sont décrites dans la <A href="/privacy#conservation">politique de confidentialité</A>.
                    </P>
                </>
            ),
        },
        {
            id: "responsabilite",
            title: "Disponibilité et responsabilité",
            content: (
                <>
                    <P>
                        Nous faisons de notre mieux pour que {BRAND} soit accessible et sûr, sans pouvoir garantir une
                        disponibilité continue : maintenances, incidents ou causes extérieures peuvent l&apos;interrompre.
                    </P>
                    <P>
                        Dans les limites permises par la loi, nous ne sommes pas responsables des contenus publiés par les
                        membres, des API tierces référencées, ni des dommages indirects liés à l&apos;utilisation de la plateforme.
                        Rien dans ces conditions n&apos;écarte une responsabilité qui ne peut pas l&apos;être légalement.
                    </P>
                </>
            ),
        },
        {
            id: "modifications",
            title: "Modification des conditions",
            content: (
                <P>
                    Nous pouvons faire évoluer ces conditions. En cas de changement important, nous vous prévenons au
                    moins 30 jours à l&apos;avance (e-mail ou notification) et vous demandons, si nécessaire, de les
                    accepter à nouveau. La date et la version en vigueur figurent en haut de cette page.
                </P>
            ),
        },
        {
            id: "droit",
            title: "Droit applicable et litiges",
            content: (
                <>
                    <P>
                        Ces conditions sont régies par le droit de la République Démocratique du Congo. En cas de
                        désaccord, écrivez-nous d&apos;abord : nous chercherons une solution amiable.
                    </P>
                    <P>
                        À défaut d&apos;accord, le litige sera porté devant les juridictions compétentes de{" "}
                        <ToFill>[ville, ex. Kinshasa/Gombe]</ToFill>. Si vous résidez dans l&apos;Union européenne, vous
                        conservez la protection des règles impératives de votre pays de résidence.
                    </P>
                </>
            ),
        },
        {
            id: "contact",
            title: "Nous contacter",
            content: (
                <>
                    <H3>Pour toute question sur ces conditions</H3>
                    <P>
                        Écrivez à <ToFill>[contact@domaine]</ToFill> ou par courrier à <ToFill>[adresse postale]</ToFill>.
                    </P>
                </>
            ),
        },
    ],
};
