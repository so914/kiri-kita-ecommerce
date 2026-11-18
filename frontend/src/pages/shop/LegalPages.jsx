import { Link } from 'react-router-dom';
import { brand } from '../../utils/brand';

function LegalDocument({ title, intro, children }) {
  return (
    <article className="max-w-3xl space-y-8">
      <header className="border-b border-line pb-6">
        <h1 className="font-display text-3xl font-medium tracking-[-0.04em] text-ink sm:text-4xl">{title}</h1>
        <p className="mt-4 text-sm leading-7 text-muted">{intro}</p>
      </header>
      <div className="space-y-8 text-sm leading-7 text-muted">{children}</div>
    </article>
  );
}

function Section({ title, children }) {
  return (
    <section className="space-y-2">
      <h2 className="font-display text-xl font-medium text-ink">{title}</h2>
      {children}
    </section>
  );
}

function ToComplete({ children }) {
  return (
    <p className="border-l-2 border-[#b98761] bg-[#faf7f3] px-4 py-3 text-ink">
      <strong>À compléter avant la mise en ligne :</strong> {children}
    </p>
  );
}

export function LegalNoticePage() {
  return (
    <LegalDocument
      title="Mentions légales"
      intro={`Les informations légales relatives au site ${brand} sont présentées ci-dessous. Les champs signalés doivent être complétés par l’éditeur avec ses informations exactes.`}
    >
      <Section title="Éditeur du site">
        <p>{brand} est le nom de la boutique en ligne.</p>
        <ToComplete>
          identité ou dénomination sociale de l’éditeur, forme juridique, adresse du siège, numéro d’immatriculation et adresse e-mail de contact.
        </ToComplete>
        <ToComplete>Nom du directeur ou de la directrice de la publication.</ToComplete>
      </Section>

      <Section title="Hébergement">
        <ToComplete>Nom, dénomination sociale, adresse et moyen de contact de l’hébergeur du site.</ToComplete>
      </Section>

      <Section title="Propriété intellectuelle">
        <p>
          Les textes, visuels, illustrations, marques et autres contenus du site sont protégés par les règles applicables
          à la propriété intellectuelle. Toute reproduction ou réutilisation sans autorisation préalable de leur titulaire
          est interdite, sauf exception légale.
        </p>
      </Section>

      <Section title="Données personnelles">
        <p>
          Le traitement des données liées aux comptes, commandes et inscriptions à la lettre d’information est décrit dans
          notre <Link to="/politique-de-confidentialite" className="text-ink underline underline-offset-4">politique de confidentialité</Link>.
        </p>
      </Section>
    </LegalDocument>
  );
}

export function PrivacyPolicyPage() {
  return (
    <LegalDocument
      title="Politique de confidentialité"
      intro={`Cette page décrit les données utilisées par la boutique ${brand}, selon les fonctionnalités actuellement disponibles. Les coordonnées du responsable et les durées de conservation exactes doivent être renseignées par l’éditeur.`}
    >
      <Section title="Responsable du traitement">
        <ToComplete>
          identité et adresse du responsable du traitement, ainsi qu’une adresse e-mail permettant d’exercer vos droits ou de poser une question.
        </ToComplete>
      </Section>

      <Section title="Données et finalités">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Création et sécurisation du compte : nom, adresse e-mail, mot de passe stocké sous forme hachée, langue choisie
            et, si renseignés, âge et numéro de téléphone. Des codes temporaires sont utilisés pour vérifier l’adresse e-mail
            et confirmer certaines connexions.
          </li>
          <li>
            Traitement des commandes : articles commandés, quantités, prix, statut de commande et de paiement, ainsi que
            les informations nécessaires à la livraison (destinataire, adresse, ville, région, code postal et téléphone).
          </li>
          <li>
            Lettre d’information : adresse e-mail et date du consentement, uniquement après votre inscription volontaire.
          </li>
        </ul>
      </Section>

      <Section title="Base et caractère obligatoire">
        <p>
          Les données nécessaires au compte et à la commande sont utilisées pour fournir les services demandés et gérer
          leur sécurité. L’inscription à la lettre d’information repose sur votre consentement et reste facultative.
          Les informations indispensables à une commande sont nécessaires à son traitement.
        </p>
      </Section>

      <Section title="Destinataires et conservation">
        <p>
          Les données sont accessibles aux personnes autorisées qui gèrent la boutique et, lorsque cela est nécessaire,
          aux prestataires techniques intervenant pour l’hébergement, la base de données, l’envoi d’e-mails ou l’exécution
          des commandes.
        </p>
        <ToComplete>
          identité des prestataires concernés, durées de conservation par catégorie de données et modalités de suppression ou d’archivage.
        </ToComplete>
      </Section>

      <Section title="Stockage dans votre navigateur">
        <p>
          La version actuelle du site utilise le stockage local du navigateur pour mémoriser la langue choisie, le panier,
          ainsi que l’état de connexion et les informations de compte nécessaires à l’affichage. Vous pouvez effacer ces
          données depuis les réglages de votre navigateur ; le panier et la session pourront alors être réinitialisés.
        </p>
      </Section>

      <Section title="Vos droits">
        <p>
          Selon la réglementation applicable, vous pouvez demander l’accès à vos données, leur rectification ou leur
          effacement, limiter certains traitements, vous opposer à ceux-ci ou demander leur portabilité. Vous pouvez
          également retirer votre consentement à la lettre d’information. Pour exercer ces droits, contactez le responsable
          du traitement à l’adresse qui doit être indiquée dans les mentions légales. Vous pouvez aussi saisir l’autorité
          de protection des données compétente.
        </p>
      </Section>
    </LegalDocument>
  );
}
