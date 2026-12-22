/* Conexão das salas. No claude.ai usa a sala da própria página; em qualquer outro site usa o Firebase.
   Os dois lados oferecem a mesma coisa: entra(nome) -> { publica(dados), ouve(fn, erro), sai() }. */
import { noClaude } from './ui.js';

const FIREBASE = 'https://www.gstatic.com/firebasejs/10.12.2/';
let conexao = null;

async function peloClaude() {
  const sala = await window.claude.use('room');
  if (!sala) throw new Error('sem sala');
  return async nome => {
    const s = await sala.join(nome);
    return { publica: d => s.presence(d), ouve: (fn, erro) => s.onPeers(x => fn(x.peers), erro), sai: () => s.leave() };
  };
}

function carregaScript(src) {
  return new Promise((ok, erro) => {
    const s = document.createElement('script');
    Object.assign(s, { src, onload: ok, onerror: erro });
    document.head.append(s);
  });
}

async function peloFirebase() {
  if (!window.FIREBASE_CONFIG) await carregaScript('firebase-config.js');
  const [{ initializeApp }, { getAuth, signInAnonymously }, { getDatabase, ref, set, onValue, remove, onDisconnect }] =
    await Promise.all(['app', 'auth', 'database'].map(m => import(`${FIREBASE}firebase-${m}.js`)));
  const app = initializeApp(window.FIREBASE_CONFIG), banco = getDatabase(app), auth = getAuth(app);
  await auth.authStateReady();
  const id = (auth.currentUser || (await signInAnonymously(auth)).user).uid;

  return async nome => {
    const raiz = 'salas/' + nome, meu = ref(banco, `${raiz}/${id}`);
    let eu = {}, saiu = false;
    const limpo = () => JSON.parse(JSON.stringify({ ...eu, ts: Date.now() }));
    await onDisconnect(meu).remove();
    /* quem foi mandar o código no WhatsApp perde a conexão; ao voltar, entra de novo sozinho */
    const paraDeVigiar = onValue(ref(banco, '.info/connected'), s => {
      if (s.val() !== true || saiu || !eu.nome) return;
      onDisconnect(meu).remove().catch(() => {});
      set(meu, limpo()).catch(() => {});
    });
    return {
      publica: async dados => { eu = { ...eu, ...dados }; await set(meu, limpo()); },
      ouve: (fn, erro) => onValue(ref(banco, raiz), s => fn(Object.entries(s.val() || {}).map(([peer, presence]) =>
        ({ peer, isMe: peer === id, presence: presence || {} }))), erro),
      sai: async () => { saiu = true; paraDeVigiar(); await onDisconnect(meu).cancel(); await remove(meu); },
    };
  };
}

export async function entraNaRede(nomeDaSala) {
  conexao = conexao || await (noClaude ? peloClaude() : peloFirebase());
  return conexao(nomeDaSala);
}
