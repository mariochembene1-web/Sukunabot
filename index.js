const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const express = require('express');
const pino = require('pino');
const app = express();
app.get('/', (req, res) => res.send('Sukuna Bot Online!'));
app.listen(3000);

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('auth');
  const sock = makeWASocket({ auth: state, logger: pino({ level: 'silent' }), printQRInTerminal: false, browser: ['Sukuna Bot', 'Chrome', '1.0'] });
  sock.ev.on('creds.update', saveCreds);

  if (!sock.authState.creds.registered) {
    const num = process.env.PHONE_NUMBER || '258840000000';
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(num.replace(/[^0-9]/g, ''));
        console.log('CODIGO DE PAREAMENTO:', code);
      } catch (e) { console.log('Erro pairing:', e.message); }
    }, 3000);
  }

  sock.ev.on('connection.update', (u) => {
    const { connection, lastDisconnect } = u;
    if (connection === 'open') console.log('CONECTADO!');
    if (connection === 'close' && lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) start();
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const m = messages[0];
    if (!m.message || m.key.fromMe) return;
    const texto = m.message.conversation || m.message.extendedTextMessage?.text || '';
    const jid = m.key.remoteJid;
    if (texto.toLowerCase() === '.menu' || texto.toLowerCase() === 'menu') {
      await sock.sendMessage(jid, { text: '*👹 SUKUNA BOT*\n\n.menu - Ver menu\n.ping - Testar bot\n.sticker - Fazer sticker\n\nBot by Mario' });
    }
    if (texto.toLowerCase() === '.ping') {
      await sock.sendMessage(jid, { text: 'Pong! 🏓 Bot online!' });
    }
  });
}
start();
