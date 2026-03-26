# Aide Memoire JS Mobile (React Native + Expo)

Application mobile d'aide-memoire JavaScript avec:
- Playground JS
- Snippets
- Reference
- Memoire (favoris, historique, notes)
- Chatbot multi-IA (OpenAI, Claude, Mistral, Gemini, Grok, Perplexity)

## V2 securisee

- Proxy backend pour le chatbot: `POST /api/chat`
- Execution JS sandbox cote serveur: `POST /api/run`
- Fallback execution locale si le backend est indisponible

## Installation

```bash
npm install
```

## Lancer le backend API

```bash
npm run api
```

Mode watch:

```bash
npm run api:dev
```

L'API demarre sur `http://localhost:8787`.

## Lancer l'app mobile

```bash
npm run android
# ou
npm run web
# ou
npm run ios
```

## Configuration URL backend dans l'app

Par defaut l'app essaye d'utiliser l'hote Expo detecte automatiquement.
Tu peux aussi modifier manuellement l'URL backend depuis:
- onglet `Playground` (execution sandbox)
- onglet `Chatbot IA`

Exemples:
- Web local: `http://localhost:8787`
- Android emulator: `http://10.0.2.2:8787`

## Variables d'environnement

Copier `.env.example` vers `.env` si besoin:

```bash
cp .env.example .env
```

Contenu:

```env
PORT=8787
```
