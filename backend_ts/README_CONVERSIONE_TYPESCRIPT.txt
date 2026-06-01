BACKEND MSN2 - VERSIONE TYPESCRIPT

Questa versione mantiene la stessa logica del backend JavaScript originale.
Sono stati cambiati solamente linguaggio/configurazione e nomi file:

- .js -> .ts
- SRC -> src
- aggiunto tsconfig.json
- aggiornato package.json
- aggiunti tipi base per Express Request e Socket.IO
- rimosso .env reale
- aggiunto .env.example
- rimosso node_modules dallo zip

COME AVVIARLO

1. Apri terminale nella cartella backend_ts
2. Installa dipendenze:
   npm install

3. Crea il file .env copiando .env.example:
   cp .env.example .env

   Su Windows puoi copiare manualmente .env.example e rinominarlo .env

4. Inserisci nel .env le credenziali reali di MySQL e Mailtrap

5. Genera Prisma Client:
   npx prisma generate

6. Avvia backend:
   npm run dev

COMANDI UTILI

npm run dev      -> avvia backend TS in sviluppo
npm run build    -> compila TypeScript in dist
npm start        -> avvia versione compilata
npx prisma studio -> apre database

NOTA
La logica di auth, admin, socket, WebRTC, mail, upload e Prisma è rimasta invariata.
