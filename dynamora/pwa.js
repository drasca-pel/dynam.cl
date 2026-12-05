
/* ==========================================
   DYNAMORA PWA SYSTEM
   Installation + Update Notifications
   ========================================== */

(() => {
  let deferredInstallPrompt = null;
  let updateReloading = false;

  const isIOS =
    /iphone|ipad|ipod/i.test(navigator.userAgent) &&
    !window.MSStream;

  const isInstalled =
    window.matchMedia('(display-mode: standalone)').matches ||
    navigator.standalone === true;

  /* ---------- STYLES ---------- */

  const style = document.createElement('style');

  style.textContent = `
    #dynamora-install {
      position: fixed;
      left: 50%;
      bottom: max(16px, env(safe-area-inset-bottom));
      transform: translateX(-50%);
      z-index: 1000;
      width: min(92vw, 390px);
      padding: 14px;
      border: 1px solid rgba(94,240,255,.4);
      border-radius: 16px;
      background: rgba(10,15,36,.96);
      color: #eaf0ff;
      box-shadow: 0 8px 35px rgba(0,0,0,.45);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      font-family: "Segoe UI", sans-serif;
      backdrop-filter: blur(12px);
    }

    #dynamora-install .install-copy {
      flex: 1;
      text-align: left;
      font-size: 13px;
      line-height: 1.45;
    }

    #dynamora-install .install-copy b {
      display: block;
      color: #5ef0ff;
      font-size: 15px;
      margin-bottom: 3px;
    }

    #dynamora-install button {
      border: 0;
      border-radius: 10px;
      padding: 10px 14px;
      background: linear-gradient(135deg,#5ef0ff,#3a7bff);
      color: #06102a;
      font-weight: 800;
      cursor: pointer;
      white-space: nowrap;
    }

    #dynamora-install .install-close {
      background: transparent;
      color: white;
      padding: 4px 7px;
      font-size: 18px;
    }

    #dynamora-ios-help {
      position: fixed;
      inset: 0;
      z-index: 1001;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 20px;
      background: rgba(0,0,0,.75);
      font-family: "Segoe UI", sans-serif;
    }

    #dynamora-ios-help .ios-card {
      width: min(100%, 350px);
      padding: 22px;
      border-radius: 18px;
      background: #0c122c;
      color: white;
      border: 1px solid rgba(94,240,255,.4);
      line-height: 1.6;
    }

    #dynamora-ios-help h3 {
      color: #5ef0ff;
      margin-bottom: 12px;
    }

    #dynamora-ios-help button {
      margin-top: 14px;
      padding: 10px 18px;
    }
  `;

  document.head.appendChild(style);

  /* ---------- INSTALL INTERFACE ---------- */

  function createInstallPrompt() {
    if (document.getElementById('dynamora-install')) return;

    const banner = document.createElement('div');
    banner.id = 'dynamora-install';

    banner.innerHTML = `
      <div class="install-copy">
        <b>Install Dynamora</b>
        Get the full-screen game experience on your device.
      </div>
      <button id="dynamora-install-btn">Install</button>
      <button class="install-close" id="dynamora-install-close"
        aria-label="Close">×</button>
    `;

    document.body.appendChild(banner);

    document.getElementById('dynamora-install-close')
      .onclick = () => banner.remove();

    document.getElementById('dynamora-install-btn')
      .onclick = async () => {
        if (isIOS) {
          showIOSInstructions();
          return;
        }

        if (!deferredInstallPrompt) return;

        deferredInstallPrompt.prompt();

        await deferredInstallPrompt.userChoice;

        deferredInstallPrompt = null;
        banner.remove();
      };
  }

  /* ---------- IPHONE INSTALL INSTRUCTIONS ---------- */

  function showIOSInstructions() {
    let modal = document.getElementById('dynamora-ios-help');

    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'dynamora-ios-help';

      modal.innerHTML = `
        <div class="ios-card">
          <h3>Install Dynamora</h3>
          <p>
            1. Tap the <b>Share</b> button in Safari.
          </p>
          <p>
            2. Select <b>Add to Home Screen</b>.
          </p>
          <p>
            3. Tap <b>Add</b> to install Dynamora.
          </p>
          <button id="dynamora-ios-close">Got it</button>
        </div>
      `;

      document.body.appendChild(modal);

      document.getElementById('dynamora-ios-close')
        .onclick = () => {
          modal.style.display = 'none';
        };
    }

    modal.style.display = 'flex';
  }

  /* ---------- BROWSER INSTALL DETECTION ---------- */

  if (!isInstalled) {
    if (isIOS) {
      createInstallPrompt();
    }

    window.addEventListener('beforeinstallprompt', event => {
      event.preventDefault();

      deferredInstallPrompt = event;
      createInstallPrompt();
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      document.getElementById('dynamora-install')?.remove();
    });
  }

  /* ---------- SERVICE WORKER ---------- */

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
      try {
        const registration =
          await navigator.serviceWorker.register('./sw.js');

        function showUpdate(worker) {
          const bar = document.getElementById('upd');
          const button = document.getElementById('updBtn');

          if (!bar || !button) return;

          bar.classList.remove('hide');

          button.onclick = () => {
            button.disabled = true;
            button.textContent = 'Updating...';
            worker.postMessage('skip');
          };
        }

        if (registration.waiting && navigator.serviceWorker.controller) {
          showUpdate(registration.waiting);
        }

        registration.addEventListener('updatefound', () => {
          const worker = registration.installing;
          if (!worker) return;

          worker.addEventListener('statechange', () => {
            if (
              worker.state === 'installed' &&
              navigator.serviceWorker.controller
            ) {
              showUpdate(worker);
            }
          });
        });

        setInterval(() => {
          registration.update().catch(() => {});
        }, 60 * 60 * 1000);

      } catch (error) {
        console.error('Dynamora service worker error:', error);
      }
    });

    navigator.serviceWorker.addEventListener(
      'controllerchange',
      () => {
        if (!updateReloading) {
          updateReloading = true;
          window.location.reload();
        }
      }
    );
  }
})();
