// Fonction serveur Netlify — proxy sécurisé vers l'API Anthropic.
//
// La clé API ne doit JAMAIS être écrite dans le code envoyé au navigateur
// du client. Elle est lue ici depuis une variable d'environnement, définie
// dans Netlify (Site settings > Environment variables > ANTHROPIC_API_KEY).
//
// Ce fichier ne fonctionne que sur un vrai site Netlify (déployé via
// `netlify deploy` ou relié à un dépôt Git) — pas sur un simple dépôt de
// fichier via netlify.com/drop, qui ne fait tourner aucune fonction serveur.

exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method not allowed" };
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "ANTHROPIC_API_KEY n'est pas configurée sur ce site Netlify."
      })
    };
  }

  let payload;
  try {
    payload = JSON.parse(event.body);
  } catch (e) {
    return { statusCode: 400, body: JSON.stringify({ error: "Corps de requête invalide." }) };
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1000,
        messages: payload.messages
      })
    });

    const data = await response.json();

    return {
      statusCode: response.status,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message })
    };
  }
};
