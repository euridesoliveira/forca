import { useState, useEffect, useCallback } from 'react';
import './App.css';

const WORD_BANK = {
  CURIOSIDADES: [
    { palavra: 'GRAVIDADE', dica: 'Força que nos mantém na Terra' },
    { palavra: 'FOTOSSÍNTESE', dica: 'Processo das plantas para produzir energia' },
    { palavra: 'EVOLUÇÃO', dica: 'Teoria de Darwin' },
    { palavra: 'OCEANO ATLÂNTICO', dica: 'Banha o Brasil' },
    { palavra: 'ARARA-AZUL', dica: 'Ave brasileira ameaçada' },
  ],
  TV: [
    { palavra: 'STRANGER THINGS', dica: 'Série com o Mundo Invertido' },
    { palavra: 'BREAKING BAD', dica: 'Professor de química' },
    { palavra: 'GAME OF THRONES', dica: 'Tronos e dragões' },
    { palavra: 'LA CASA DE PAPEL', dica: 'O Professor' },
    { palavra: 'PEAKY BLINDERS', dica: 'Gangue de chapéus' },
  ],
  FILMES: [
    { palavra: 'O SENHOR DOS ANÉIS', dica: 'Anel precioso' },
    { palavra: 'HARRY POTTER', dica: 'Hogwarts' },
    { palavra: 'STAR WARS', dica: 'Uma galáxia muito distante' },
    { palavra: 'O AUTO DA COMPADECIDA', dica: 'Clássico brasileiro' },
    { palavra: 'OS VINGADORES', dica: 'Equipe de heróis' },
  ],
  OUTROS: [
    { palavra: 'DESENVOLVEDORA', dica: 'Profissão da Eurides 😉' },
    { palavra: 'ALGORITMO', dica: 'Sequência lógica' },
    { palavra: 'RESPONSIVIDADE', dica: 'Adaptação a telas' },
    { palavra: 'COMPONENTE', dica: 'Parte reutilizável' },
    { palavra: 'JAVASCRIPT', dica: 'Linguagem da web' },
  ]
};

const KEYS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÇ'.split('');
const MAX_WRONG = 6;

const normalize = (s) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();

const isLetter = (ch) => /[A-Za-zÀ-ÖØ-öø-ÿÇç]/.test(ch);

const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

const formatCategory = (key) => {
  if (key === 'PERSONALIZADO') return 'Personalizado';
  if (key === 'CURIOSIDADES') return 'Curiosidades';
  return key.charAt(0) + key.slice(1).toLowerCase();
};

function App() {
  const [category, setCategory] = useState('ALEATORIO');
  const [secret, setSecret] = useState(null);
  const [normalized, setNormalized] = useState('');
  const [revealed, setRevealed] = useState([]);
  const [wrong, setWrong] = useState(0);
  const [guessedKeys, setGuessedKeys] = useState({});
  const [showHint, setShowHint] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [customWord, setCustomWord] = useState('');
  const [customHint, setCustomHint] = useState('');
  const [gameOver, setGameOver] = useState(false);

  const getRandomWordByCategory = useCallback((catKey) => {
    const list = WORD_BANK[catKey];
    if (!list || !list.length) return null;
    const item = pickRandom(list);
    return { ...item, categoria: catKey };
  }, []);

  const getRandomFromAnyCategory = useCallback(() => {
    const keys = Object.keys(WORD_BANK);
    const catKey = pickRandom(keys);
    return getRandomWordByCategory(catKey);
  }, [getRandomWordByCategory]);

  const buildCustomWord = useCallback(() => {
    const w = customWord.trim();
    const h = customHint.trim();

    if (!w || w.length < 2) {
      alert('Digite uma palavra/título com pelo menos 2 caracteres.');
      return null;
    }
    const valid = /^[0-9A-Za-zÀ-ÖØ-öø-ÿÇç\s\-'']+$/.test(w);
    if (!valid) {
      alert('Use apenas letras, números, espaços, hífen e apóstrofo.');
      return null;
    }
    return { palavra: w.toUpperCase(), dica: h || '—', categoria: 'PERSONALIZADO' };
  }, [customWord, customHint]);

  const startNewGame = useCallback((mode = category) => {
    let newSecret;

    if (mode === 'PERSONALIZADO') {
      newSecret = buildCustomWord();
      if (!newSecret) return;
    } else if (mode === 'ALEATORIO') {
      newSecret = getRandomFromAnyCategory();
    } else {
      newSecret = getRandomWordByCategory(mode);
    }

    const norm = normalize(newSecret.palavra);
    const rev = newSecret.palavra.split('').map(ch => !isLetter(ch));

    setSecret(newSecret);
    setNormalized(norm);
    setRevealed(rev);
    setWrong(0);
    setGuessedKeys({});
    setShowHint(false);
    setMessage('');
    setMessageType('');
    setGameOver(false);
  }, [category, buildCustomWord, getRandomFromAnyCategory, getRandomWordByCategory]);

  const handleGuess = useCallback((letter) => {
    if (gameOver || guessedKeys[letter]) return;

    const L = normalize(letter);
    let matched = false;
    const newRevealed = [...revealed];

    normalized.split('').forEach((nCh, i) => {
      if (!isLetter(secret.palavra[i])) return;
      if (nCh === L && !revealed[i]) {
        newRevealed[i] = true;
        matched = true;
      }
    });

    setRevealed(newRevealed);
    setGuessedKeys({ ...guessedKeys, [letter]: matched ? 'success' : 'error' });

    if (!matched) {
      setWrong(w => w + 1);
    }
  }, [gameOver, guessedKeys, normalized, revealed, secret]);

  useEffect(() => {
    if (!secret) return;

    const totalLetters = secret.palavra.split('').filter(isLetter).length;
    const revealedLetters = revealed.reduce(
      (acc, v, i) => acc + (v && isLetter(secret.palavra[i]) ? 1 : 0),
      0
    );

    if (revealedLetters >= totalLetters) {
      setMessage(`🎉 Parabéns! Você acertou: ${secret.palavra}`);
      setMessageType('win');
      setGameOver(true);
      return;
    }

    if (wrong >= MAX_WRONG) {
      setMessage(`💥 Fim de jogo! A palavra era: ${secret.palavra}`);
      setMessageType('lose');
      setRevealed(secret.palavra.split('').map(() => true));
      setGameOver(true);
    }
  }, [revealed, wrong, secret]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      const key = e.key.toUpperCase();
      const isValidKey = /^[A-Z]$/.test(key) || key === 'Ç';

      if (isValidKey && !guessedKeys[key]) {
        handleGuess(key);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleGuess, guessedKeys]);

  useEffect(() => {
    startNewGame('ALEATORIO');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!secret) return null;

  const hits = revealed.reduce(
    (acc, v, i) => acc + (v && isLetter(secret.palavra[i]) ? 1 : 0),
    0
  );

  return (
    <div className="hangman-app">
      <div className="floating-bg">
        <div className="float-circle circle-1"></div>
        <div className="float-circle circle-2"></div>
        <div className="float-circle circle-3"></div>
      </div>

      <div className="container">
        <header className="header">
          <div className="header-content">
            <div className="brand">
              <div className="logo">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="url(#gradient1)" strokeWidth="2.5"/>
                  <path d="M7 17L12 7l5 10" stroke="url(#gradient2)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <defs>
                    <linearGradient id="gradient1" x1="0" y1="0" x2="24" y2="24">
                      <stop offset="0%" stopColor="#a78bfa" />
                      <stop offset="100%" stopColor="#ec4899" />
                    </linearGradient>
                    <linearGradient id="gradient2" x1="0" y1="0" x2="24" y2="24">
                      <stop offset="0%" stopColor="#ec4899" />
                      <stop offset="100%" stopColor="#a78bfa" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              <div>
                <h1 className="title">Jogo da Forca</h1>
                <p className="subtitle">Teste seu vocabulário</p>
              </div>
            </div>

            <div className="stats-bar">
              <div className="stat-item">
                <span className="stat-label">Tentativas</span>
                <span className="stat-value">{wrong}/{MAX_WRONG}</span>
              </div>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <span className="stat-label">Acertos</span>
                <span className="stat-value">{hits}</span>
              </div>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <span className="stat-label">Categoria</span>
                <span className="stat-value">{formatCategory(secret.categoria)}</span>
              </div>
            </div>
          </div>

          <div className="controls">
            <select 
              value={category} 
              onChange={(e) => setCategory(e.target.value)}
              className="select-input"
              data-testid="category-select"
            >
              <option value="ALEATORIO">🎲 Aleatório</option>
              <option value="CURIOSIDADES">🔬 Curiosidades</option>
              <option value="TV">📺 TV</option>
              <option value="FILMES">🎬 Filmes</option>
              <option value="OUTROS">💻 Outros</option>
              <option value="PERSONALIZADO">✏️ Personalizado</option>
            </select>

            {category === 'PERSONALIZADO' && (
              <>
                <input
                  type="text"
                  placeholder="Sua palavra"
                  value={customWord}
                  onChange={(e) => setCustomWord(e.target.value)}
                  className="text-input"
                  data-testid="custom-word-input"
                />
                <input
                  type="text"
                  placeholder="Dica (opcional)"
                  value={customHint}
                  onChange={(e) => setCustomHint(e.target.value)}
                  className="text-input"
                  data-testid="custom-hint-input"
                />
              </>
            )}

            <button 
              onClick={() => startNewGame(category)} 
              className="btn-primary"
              data-testid="new-game-btn"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12a9 9 0 11-6.219-8.56" />
              </svg>
              Novo Jogo
            </button>
          </div>
        </header>

        <main className="game-board">
          <div className="main-panel">
            <div className="gallows-container" data-testid="gallows-container">
              <svg viewBox="0 0 200 200" className="gallows-svg">
                <line x1="20" y1="180" x2="160" y2="180" className="gallows-base" />
                <line x1="40" y1="180" x2="40" y2="20" className="gallows-pole" />
                <line x1="40" y1="20" x2="120" y2="20" className="gallows-top" />
                <line x1="120" y1="20" x2="120" y2="40" className="gallows-rope" />

                <circle className={`part ${wrong >= 1 ? 'show' : ''}`} cx="120" cy="55" r="15" />
                <line className={`part ${wrong >= 2 ? 'show' : ''}`} x1="120" y1="70" x2="120" y2="115" />
                <line className={`part ${wrong >= 3 ? 'show' : ''}`} x1="120" y1="85" x2="100" y2="100" />
                <line className={`part ${wrong >= 4 ? 'show' : ''}`} x1="120" y1="85" x2="140" y2="100" />
                <line className={`part ${wrong >= 5 ? 'show' : ''}`} x1="120" y1="115" x2="105" y2="140" />
                <line className={`part ${wrong >= 6 ? 'show' : ''}`} x1="120" y1="115" x2="135" y2="140" />
              </svg>
            </div>

            <div className="word-section">
              <div className="category-badge">
                {formatCategory(secret.categoria)}
              </div>

              <div className="word-display" data-testid="word-display">
                {secret.palavra.split('').map((ch, i) => {
                  const isSpace = ch === ' ';
                  const isFixed = !isLetter(ch);
                  const isRevealed = revealed[i];

                  return (
                    <div
                      key={i}
                      className={`letter-slot ${isSpace ? 'space' : ''} ${isFixed ? 'fixed' : ''} ${isRevealed && !isSpace && !isFixed ? 'revealed' : ''}`}
                      data-testid={`letter-slot-${i}`}
                    >
                      {isRevealed || isSpace || isFixed ? ch : ''}
                    </div>
                  );
                })}
              </div>

              {showHint && secret.dica && (
                <div className="hint-display" data-testid="hint-display">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/>
                    <path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/>
                    <line x1="12" y1="17" x2="12.01" y2="17"/>
                  </svg>
                  <span>{secret.dica}</span>
                </div>
              )}

              {message && (
                <div className={`message ${messageType}`} data-testid="game-message">
                  {message}
                </div>
              )}
            </div>

            <div className="keyboard" data-testid="keyboard">
              {KEYS.map((letter) => {
                const state = guessedKeys[letter];
                return (
                  <button
                    key={letter}
                    onClick={() => handleGuess(letter)}
                    disabled={gameOver || !!state}
                    className={`key ${state || ''}`}
                    data-testid={`key-${letter}`}
                  >
                    {letter}
                  </button>
                );
              })}
            </div>

            <div className="action-buttons">
              <button 
                onClick={() => setShowHint(!showHint)} 
                className="btn-secondary"
                data-testid="hint-btn"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 006 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/>
                  <path d="M9 18h6"/>
                  <path d="M10 22h4"/>
                </svg>
                {showHint ? 'Ocultar' : 'Mostrar'} Dica
              </button>

              {category === 'PERSONALIZADO' && (
                <button 
                  onClick={() => {
                    setCustomWord('');
                    setCustomHint('');
                  }} 
                  className="btn-secondary"
                  data-testid="clear-custom-btn"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                  Limpar
                </button>
              )}
            </div>
          </div>

          <aside className="side-panel">
            <div className="info-card">
              <h3 className="info-title">Como Jogar</h3>
              <div className="info-content">
                <div className="info-item">
                  <div className="info-icon">🎯</div>
                  <p>Escolha uma categoria ou crie sua própria palavra personalizada</p>
                </div>
                <div className="info-item">
                  <div className="info-icon">⌨️</div>
                  <p>Clique nas letras ou use seu teclado físico para adivinhar</p>
                </div>
                <div className="info-item">
                  <div className="info-icon">💡</div>
                  <p>Use a dica se precisar de ajuda</p>
                </div>
                <div className="info-item">
                  <div className="info-icon">⚠️</div>
                  <p>Você tem <strong>6 tentativas</strong> antes de perder</p>
                </div>
              </div>

              <div className="legend">
                <div className="legend-item">
                  <span className="dot success"></span>
                  <span>Acerto</span>
                </div>
                <div className="legend-item">
                  <span className="dot error"></span>
                  <span>Erro</span>
                </div>
              </div>
            </div>

            <div className="info-card">
              <h3 className="info-title">Estatísticas</h3>
              <div className="stats-grid">
                <div className="stat-box">
                  <div className="stat-box-value">{wrong}</div>
                  <div className="stat-box-label">Erros</div>
                </div>
                <div className="stat-box">
                  <div className="stat-box-value">{hits}</div>
                  <div className="stat-box-label">Acertos</div>
                </div>
                <div className="stat-box full">
                  <div className="progress-bar">
                    <div 
                      className="progress-fill"
                      style={{
                        width: `${(hits / secret.palavra.split('').filter(isLetter).length) * 100}%`
                      }}
                    ></div>
                  </div>
                  <div className="stat-box-label">Progresso</div>
                </div>
              </div>
            </div>
          </aside>
        </main>

        <footer className="footer">
          <p>💜 Palavras com acentos são reconhecidas mesmo sem acento</p>
        </footer>
      </div>
    </div>
  );
}

export default App;