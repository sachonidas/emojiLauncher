class MeetEmojiLauncher {
  constructor() {
    this.selectedEmoji = '😀';
    this.isTargeting = false;
    this.panelVisible = false;
    
    // Emojis populares para el launcher
    this.emojis = [
      '😀', '😂', '🥰', '😍', '🤔', '😮', '😊', '👍',
      '👎', '👏', '🙌', '👋', '✋', '👌', '💯', '🔥',
      '❤️', '💔', '✨', '⭐', '🎉', '🎊', '🏆', '👑',
      '💪', '🤝', '🙏', '🤯', '🤩', '🥳', '😎', '🤪'
    ];
    
    this.init();
  }
  
  init() {
    // Esperar a que Google Meet cargue completamente
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.setup());
    } else {
      this.setup();
    }
  }
  
  setup() {
    // Verificar que estamos en una reunión activa
    const checkMeetReady = () => {
      const participants = this.getParticipants();
      if (participants.length > 0) {
        this.createInterface();
        console.log('Meet Emoji Launcher activado!');
      } else {
        setTimeout(checkMeetReady, 1000);
      }
    };
    
    checkMeetReady();
  }
  
  getParticipants() {
    // Buscar contenedores de participantes en Google Meet
    const selectors = [
      '[data-participant-id]',
      '[jsname="A5il2e"]', // Selector común para videos de participantes
      '.KV1GEc', // Otro selector para participantes
      '[data-allocation-index]' // Selector alternativo
    ];
    
    for (const selector of selectors) {
      const participants = document.querySelectorAll(selector);
      if (participants.length > 0) {
        return Array.from(participants).filter(el => {
          // Filtrar elementos que realmente contienen video
          return el.querySelector('video') || el.querySelector('[data-participant-id]');
        });
      }
    }
    
    return [];
  }
  
  createInterface() {
    // Botón de toggle
    this.createToggleButton();
    
    // Panel de emojis (oculto inicialmente)
    this.createEmojiPanel();
  }
  
  createToggleButton() {
    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'emoji-toggle-btn';
    toggleBtn.innerHTML = '🚀';
    toggleBtn.title = 'Lanzar Emojis';
    
    toggleBtn.addEventListener('click', () => {
      this.togglePanel();
    });
    
    document.body.appendChild(toggleBtn);
  }
  
  createEmojiPanel() {
    const panel = document.createElement('div');
    panel.className = 'emoji-launcher-panel';
    panel.style.display = 'none';
    
    panel.innerHTML = `
      <div class="emoji-launcher-header">🚀 Lanzador de Emojis</div>
      <div class="emoji-grid">
        ${this.emojis.map(emoji => 
          `<button class="emoji-button" data-emoji="${emoji}">${emoji}</button>`
        ).join('')}
      </div>
      <div class="instructions">
        <div class="step-indicator">Paso 1:</div>
        <div>Selecciona un emoji</div>
        <div class="step-indicator">Paso 2:</div>
        <div>Haz clic en un participante</div>
      </div>
    `;
    
    // Event listeners para emojis
    panel.querySelectorAll('.emoji-button').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.selectEmoji(e.target.dataset.emoji, e.target);
      });
    });
    
    document.body.appendChild(panel);
    this.panel = panel;
  }
  
  togglePanel() {
    this.panelVisible = !this.panelVisible;
    this.panel.style.display = this.panelVisible ? 'block' : 'none';
    
    if (this.panelVisible) {
      this.enableTargeting();
    } else {
      this.disableTargeting();
    }
  }
  
  selectEmoji(emoji, buttonElement) {
    this.selectedEmoji = emoji;
    
    // Actualizar UI
    this.panel.querySelectorAll('.emoji-button').forEach(btn => 
      btn.classList.remove('selected')
    );
    buttonElement.classList.add('selected');
  }
  
  enableTargeting() {
    this.isTargeting = true;
    document.body.classList.add('targeting-mode');
    
    // Añadir event listeners a participantes
    const participants = this.getParticipants();
    participants.forEach(participant => {
      participant.style.position = 'relative';
      participant.addEventListener('click', this.handleParticipantClick.bind(this));
      participant.addEventListener('mouseenter', this.showTargetIndicator.bind(this));
      participant.addEventListener('mouseleave', this.hideTargetIndicator.bind(this));
    });
  }
  
  disableTargeting() {
    this.isTargeting = false;
    document.body.classList.remove('targeting-mode');
    
    // Remover event listeners
    const participants = this.getParticipants();
    participants.forEach(participant => {
      participant.removeEventListener('click', this.handleParticipantClick.bind(this));
      participant.removeEventListener('mouseenter', this.showTargetIndicator.bind(this));
      participant.removeEventListener('mouseleave', this.hideTargetIndicator.bind(this));
    });
  }
  
  showTargetIndicator(event) {
    if (!this.isTargeting) return;
    
    const overlay = document.createElement('div');
    overlay.className = 'participant-target-overlay';
    overlay.id = 'target-indicator';
    
    event.target.appendChild(overlay);
  }
  
  hideTargetIndicator(event) {
    const overlay = event.target.querySelector('#target-indicator');
    if (overlay) {
      overlay.remove();
    }
  }
  
  handleParticipantClick(event) {
    if (!this.isTargeting) return;
    
    event.preventDefault();
    event.stopPropagation();
    
    const targetElement = event.currentTarget;
    this.launchEmoji(targetElement);
  }
  
  launchEmoji(targetElement) {
    // Obtener posiciones
    const sourceRect = this.getMyVideoPosition();
    const targetRect = targetElement.getBoundingClientRect();
    
    if (!sourceRect) {
      console.warn('No se pudo encontrar tu video');
      return;
    }
    
    // Crear emoji volador
    const flyingEmoji = document.createElement('div');
    flyingEmoji.className = 'flying-emoji';
    flyingEmoji.textContent = this.selectedEmoji;
    
    // Posición inicial (tu video)
    flyingEmoji.style.left = `${sourceRect.left + sourceRect.width / 2}px`;
    flyingEmoji.style.top = `${sourceRect.top + sourceRect.height / 2}px`;
    
    // Calcular trayectoria
    const deltaX = (targetRect.left + targetRect.width / 2) - (sourceRect.left + sourceRect.width / 2);
    const deltaY = (targetRect.top + targetRect.height / 2) - (sourceRect.top + sourceRect.height / 2);
    
    flyingEmoji.style.setProperty('--deltaX', `${deltaX}px`);
    flyingEmoji.style.setProperty('--deltaY', `${deltaY}px`);
    
    // Actualizar animación con valores calculados
    const keyframes = `
      @keyframes flyToTarget {
        0% {
          transform: translate(0, 0) scale(0.5) rotate(0deg);
          opacity: 0;
        }
        20% {
          transform: translate(${deltaX * 0.2}px, ${deltaY * 0.2}px) scale(1.2) rotate(180deg);
          opacity: 1;
        }
        80% {
          transform: translate(${deltaX * 0.8}px, ${deltaY * 0.8}px) scale(1) rotate(340deg);
          opacity: 1;
        }
        100% {
          transform: translate(${deltaX}px, ${deltaY}px) scale(1.5) rotate(360deg);
          opacity: 0;
        }
      }
    `;
    
    // Inyectar keyframes dinámicos
    const style = document.createElement('style');
    style.textContent = keyframes;
    document.head.appendChild(style);
    
    document.body.appendChild(flyingEmoji);
    
    // Efecto de impacto al final
    setTimeout(() => {
      this.createImpactEffect(targetRect);
      flyingEmoji.remove();
      style.remove();
    }, 1500);
    
    console.log(`Emoji ${this.selectedEmoji} lanzado a participante!`);
  }
  
  getMyVideoPosition() {
    // Buscar tu propio video (típicamente tiene clases específicas)
    const selectors = [
      '[data-self-video="true"]',
      '.yAWNEb', // Selector común para video propio en Meet
      '.org-joinee-video-container[data-self]',
      '[aria-label*="tú"]',
      '[aria-label*="you"]'
    ];
    
    for (const selector of selectors) {
      const myVideo = document.querySelector(selector);
      if (myVideo) {
        return myVideo.getBoundingClientRect();
      }
    }
    
    // Fallback: usar el primer video encontrado
    const firstVideo = document.querySelector('video');
    return firstVideo ? firstVideo.getBoundingClientRect() : null;
  }
  
  createImpactEffect(targetRect) {
    const impact = document.createElement('div');
    impact.className = 'impact-effect';
    
    impact.style.left = `${targetRect.left + targetRect.width / 2 - 30}px`;
    impact.style.top = `${targetRect.top + targetRect.height / 2 - 30}px`;
    
    document.body.appendChild(impact);
    
    setTimeout(() => {
      impact.remove();
    }, 600);
  }
}

// Inicializar cuando la página esté lista
if (window.location.hostname === 'meet.google.com') {
  // Esperar a que Meet cargue completamente
  const observer = new MutationObserver((mutations, obs) => {
    // Buscar indicadores de que Meet está cargado
    if (document.querySelector('[data-participant-id]') || 
        document.querySelector('[jsname="A5il2e"]') ||
        document.querySelector('video')) {
      obs.disconnect();
      new MeetEmojiLauncher();
    }
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}
