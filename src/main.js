import QRCode from 'qrcode';
import './styles.css';

const app = document.querySelector('#app');

app.innerHTML = `
  <main class="shell">
    <section class="panel">
      <div class="intro">
        <p class="eyebrow">QR Maker</p>
        <h1>URL을 QR 이미지로 만들기</h1>
      </div>

      <form class="form" id="qr-form">
        <label class="field">
          <span>URL</span>
          <input id="url-input" type="url" placeholder="https://example.com" autocomplete="url" required />
        </label>
        <button class="primary-button" type="submit">QR 생성</button>
      </form>

      <p class="message" id="message" role="status" aria-live="polite"></p>
    </section>

    <section class="result" aria-label="QR 결과">
      <div class="qr-frame">
        <canvas id="qr-canvas" width="320" height="320" aria-label="생성된 QR 코드"></canvas>
        <div class="empty-state" id="empty-state">QR</div>
      </div>
      <div class="result-actions">
        <p class="target-url" id="target-url">생성 전</p>
        <button class="secondary-button" id="download-button" type="button" disabled>PNG 다운로드</button>
      </div>
    </section>
  </main>
`;

const form = document.querySelector('#qr-form');
const urlInput = document.querySelector('#url-input');
const canvas = document.querySelector('#qr-canvas');
const emptyState = document.querySelector('#empty-state');
const message = document.querySelector('#message');
const targetUrl = document.querySelector('#target-url');
const downloadButton = document.querySelector('#download-button');

let lastQrValue = '';

function validateHttpUrl(value) {
  try {
    const url = new URL(value.trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function setMessage(text, tone = 'default') {
  message.textContent = text;
  message.dataset.tone = tone;
}

async function renderQr(value) {
  await QRCode.toCanvas(canvas, value, {
    errorCorrectionLevel: 'M',
    margin: 2,
    scale: 8,
    width: 320,
    color: {
      dark: '#111827',
      light: '#ffffff'
    }
  });
  lastQrValue = value;
  emptyState.hidden = true;
  canvas.hidden = false;
  targetUrl.textContent = value;
  downloadButton.disabled = false;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const url = urlInput.value.trim();

  if (!validateHttpUrl(url)) {
    setMessage('http:// 또는 https://로 시작하는 URL을 입력하세요.', 'error');
    return;
  }

  await renderQr(url);
  setMessage('QR을 생성했습니다.', 'success');
});

downloadButton.addEventListener('click', () => {
  if (!lastQrValue) return;
  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = 'qr-code.png';
  link.click();
});

canvas.hidden = true;
