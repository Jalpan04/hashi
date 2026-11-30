import { ic } from '../icons.js';
import { S } from '../state.js';

export function renderSyncSheet() {
  const isPaired = Boolean(S.pairing?.status?.is_paired);
  const status = S.pairing?.status;
  const pending = S.home.pending_sync_count || 0;

  return `
    <div class="sheet" id="sh">
      <div class="top">
        <h1>Sync status</h1>
        <button data-s="close" aria-label="Close">${ic('x')}</button>
      </div>

      <div class="card">
        <div class="lbl">Peer laptop</div>
        ${
          isPaired
            ? `
          <div style="font-size:16px;font-weight:500;color:#10B981">Paired with PC (${status?.peer_device_id || 'laptop'})</div>
          <div class="mono" style="margin-top:4px">Address: ${status?.peer_address || 'Not paired'}</div>
          <div class="mono" style="margin-top:2px">Paired at: ${status?.paired_at || 'Recently'}</div>
        `
            : `
          <div style="font-size:16px;font-weight:500;color:var(--mu)">PC not paired yet</div>
          <p style="color:var(--mu);margin:6px 0 0;font-size:13px">
            Pair with your desktop app to enable hotspot syncing and automatic media offload.
          </p>
        `
        }
      </div>

      ${
        !isPaired
          ? `
        <div class="card">
          <div class="lbl">Pairing setup</div>
          <p style="color:var(--mu);margin:4px 0 12px;font-size:13px">
            Scan the QR code displayed on your PC screen, or paste the pairing payload below.
          </p>

          ${
            S.pairing.isScanning
              ? `
            <div id="camera-scanner-box" style="position:relative;width:100%;height:220px;background:#000;border-radius:10px;overflow:hidden;margin-bottom:12px;display:flex;align-items:center;justify-content:center">
              <video id="qr-video" style="width:100%;height:100%;object-fit:cover"></video>
              <canvas id="qr-canvas" style="display:none"></canvas>
              <!-- Scanner target reticle -->
              <div style="position:absolute;width:160px;height:160px;border:2px solid #FF5A1F;border-radius:12px;box-shadow:0 0 0 9999px rgba(0,0,0,0.5);pointer-events:none"></div>
              <div style="position:absolute;bottom:10px;left:0;right:0;text-align:center;color:#fff;font-size:12px;text-shadow:0 1px 3px rgba(0,0,0,0.8)">Point camera at QR on PC screen</div>
            </div>
            <button class="ghost" data-action="stop-qr-scanner" style="width:100%;margin-bottom:12px">Cancel scanner</button>
          `
              : `
            <div style="display:flex;gap:8px;margin-bottom:12px">
              <button class="go" data-action="start-qr-scanner" style="flex:1;display:flex;align-items:center;justify-content:center;gap:8px">
                ${ic('qr', 18)} Scan QR code
              </button>
              <button class="ghost" data-action="trigger-qr-file" style="display:flex;align-items:center;justify-content:center;gap:6px;font-size:13px;padding:0 12px">
                ${ic('cam', 16)} Photo
              </button>
              <input type="file" id="qr-file-input" accept="image/*" capture="environment" style="display:none">
            </div>
          `
          }

          <div style="display:flex;align-items:center;gap:8px;margin:8px 0">
            <div style="flex:1;height:1px;background:var(--bd)"></div>
            <span style="font-size:11px;color:var(--mu);text-transform:uppercase">or paste payload / IP</span>
            <div style="flex:1;height:1px;background:var(--bd)"></div>
          </div>

          <textarea id="qr-input" placeholder="Paste pairing JSON or PC IP (e.g. 10.155.251.202)..." style="width:100%;height:68px;border-radius:6px;border:1px solid var(--bd);background:var(--s2);color:var(--tx);padding:8px;font-family:monospace;font-size:12px;margin-bottom:8px;box-sizing:border-box"></textarea>
          
          <button class="go" data-action="submit-qr-payload" style="width:100%;margin-bottom:8px" ${S.pairing.isPairing ? 'disabled' : ''}>
            ${S.pairing.isPairing ? 'Connecting to PC...' : 'Pair with payload'}
          </button>

          <button class="ghost" data-action="toggle-manual-pairing" style="width:100%;font-size:13px">
            ${S.pairing.showManual ? 'Hide manual entry' : 'Manual IP entry'}
          </button>

          ${
            S.pairing.showManual
              ? `
            <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px">
              <input id="man-host" placeholder="PC IP (e.g. 10.155.251.202)" value="" style="border:1px solid var(--bd);background:var(--s2);color:var(--tx);padding:8px;border-radius:6px;font-size:13px">
              <input id="man-port" type="number" placeholder="Port" value="8765" style="border:1px solid var(--bd);background:var(--s2);color:var(--tx);padding:8px;border-radius:6px;font-size:13px">
              <input id="man-secret" placeholder="Pairing Secret" value="" style="border:1px solid var(--bd);background:var(--s2);color:var(--tx);padding:8px;border-radius:6px;font-size:13px">
              <button class="go" data-action="submit-manual-pairing" style="width:100%" ${S.pairing.isPairing ? 'disabled' : ''}>
                ${S.pairing.isPairing ? 'Connecting...' : 'Connect & Pair'}
              </button>
            </div>
          `
              : ''
          }
        </div>
      `
          : ''
      }

      <div class="card">
        <div class="lbl">Items waiting</div>
        <div class="big">${pending}</div>
        <span class="mono">Saved locally in SQLite</span>
      </div>

      <div class="card">
        <div class="lbl">Last sync</div>
        <div style="font-size:15px;font-weight:500">${S.syncStatus.lastSyncText}</div>
      </div>

      ${
        S.pairing.syncSummary
          ? `
        <div class="card" style="font-size:13px;background:var(--s2)">
          Sync complete: ${S.pairing.syncSummary.pushed_count} pushed, ${S.pairing.syncSummary.pulled_count} pulled, ${S.pairing.syncSummary.media_transferred_count} media transferred, ${S.pairing.syncSummary.conflicts_count} conflicts.
        </div>
      `
          : ''
      }

      ${
        S.pairing.error
          ? `
        <div class="card" style="border:1px solid var(--ac);color:var(--tx);font-size:13px">
          Notice: ${S.pairing.error}
        </div>
      `
          : ''
      }

      ${
        isPaired
          ? `
        <button class="go" data-action="sync-now" style="width:100%" ${S.pairing.isSyncing ? 'disabled' : ''}>
          ${S.pairing.isSyncing ? 'Syncing...' : 'Sync now'}
        </button>

        <div class="card" style="margin-top:12px">
          <div class="lbl">App updates</div>
          <p style="color:var(--mu);margin:4px 0 10px;font-size:13px">
            Check for a new version on your PC and install it over LAN.
          </p>
          ${
            S.pairing.updateInfo
              ? `
            <div style="font-size:13px;margin-bottom:8px">
              Update available: <strong>${S.pairing.updateInfo.version || 'New Build'}</strong> (${(S.pairing.updateInfo.size_bytes / 1048576).toFixed(1)} MB)
            </div>
            <button class="go" data-action="download-update" style="width:100%" ${S.pairing.isDownloading ? 'disabled' : ''}>
              ${S.pairing.isDownloading ? 'Downloading & installing...' : 'Download and install update'}
            </button>
          `
              : `
            <button class="ghost" data-action="check-update" style="width:100%" ${S.pairing.isCheckingUpdate ? 'disabled' : ''}>
              ${S.pairing.isCheckingUpdate ? 'Checking server...' : 'Check for updates'}
            </button>
          `
          }
          ${
            S.pairing.updateError
              ? `
            <div style="margin-top:8px;font-size:12px;color:var(--mu)">
              ${S.pairing.updateError}
            </div>
          `
              : ''
          }
        </div>

        <button class="ghost" data-action="clear-mobile-pairing" style="width:100%;margin-top:12px;color:var(--ac)">
          Unpair PC
        </button>
      `
          : ''
      }
    </div>
  `;
}
