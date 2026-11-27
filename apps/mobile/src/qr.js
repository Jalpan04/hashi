// QR Code Scanner using live camera stream or photo capture fallback

let currentStream = null;
let animationFrameId = null;

export async function scanQrImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);

          // 1. Try BarcodeDetector
          if ('BarcodeDetector' in window) {
            const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
            detector.detect(img)
              .then((barcodes) => {
                if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
                  resolve(barcodes[0].rawValue);
                  return;
                }
                fallbackJsQr();
              })
              .catch(() => fallbackJsQr());
            return;
          }

          fallbackJsQr();

          function fallbackJsQr() {
            if (window.jsQR) {
              const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
              const code = window.jsQR(imgData.data, imgData.width, imgData.height, {
                inversionAttempts: 'dontInvert',
              });
              if (code && code.data) {
                resolve(code.data);
                return;
              }
            }
            reject(new Error('No QR code detected in image. Please try again or paste payload.'));
          }
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export async function startLiveScanner(videoEl, canvasEl, onResult, onError) {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
    });
    currentStream = stream;
    videoEl.srcObject = stream;
    videoEl.setAttribute('playsinline', 'true');
    await videoEl.play();

    const ctx = canvasEl.getContext('2d', { willReadFrequently: true });
    let detector = null;
    if ('BarcodeDetector' in window) {
      try {
        detector = new window.BarcodeDetector({ formats: ['qr_code'] });
      } catch (e) {}
    }

    const checkFrame = async () => {
      if (!currentStream) return;
      if (videoEl.readyState === videoEl.HAVE_ENOUGH_DATA) {
        canvasEl.width = videoEl.videoWidth;
        canvasEl.height = videoEl.videoHeight;
        ctx.drawImage(videoEl, 0, 0, canvasEl.width, canvasEl.height);

        if (detector) {
          try {
            const barcodes = await detector.detect(videoEl);
            if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
              stopLiveScanner();
              onResult(barcodes[0].rawValue);
              return;
            }
          } catch (e) {}
        }

        if (window.jsQR) {
          const imgData = ctx.getImageData(0, 0, canvasEl.width, canvasEl.height);
          const code = window.jsQR(imgData.data, imgData.width, imgData.height, {
            inversionAttempts: 'dontInvert',
          });
          if (code && code.data) {
            stopLiveScanner();
            onResult(code.data);
            return;
          }
        }
      }
      animationFrameId = requestAnimationFrame(checkFrame);
    };

    animationFrameId = requestAnimationFrame(checkFrame);
  } catch (err) {
    stopLiveScanner();
    if (onError) onError(err);
  }
}

export function stopLiveScanner() {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
  if (currentStream) {
    currentStream.getTracks().forEach((track) => track.stop());
    currentStream = null;
  }
}
