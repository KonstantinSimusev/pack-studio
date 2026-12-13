import { lazy, Suspense, useEffect, useState } from 'react';

import type { IDetectedBarcode } from '@yudiel/react-qr-scanner';

const Scanner = lazy(() =>
  import('@yudiel/react-qr-scanner').then((m) => ({ default: m.Scanner })),
);

const isMobile = () =>
  'ontouchstart' in window || /Android|iPhone|iPad/i.test(navigator.userAgent);

interface ILazyScannerProps {
  onScan: (codes: IDetectedBarcode[]) => void;
}

export const LazyScanner = ({ onScan }: ILazyScannerProps) => {
  const [deviceId, setDeviceId] = useState<string | undefined>();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (isMobile()) {
      setReady(true);
      return;
    }

    let cancelled = false;

    navigator.mediaDevices
      ?.getUserMedia({ video: true })
      .then((stream) => {
        stream.getTracks().forEach((t) => t.stop());
        return navigator.mediaDevices.enumerateDevices();
      })
      .then((devices) => {
        if (cancelled) return;
        setDeviceId(
          devices.find(
            (d) => d.kind === 'videoinput' && /iphone/i.test(d.label),
          )?.deviceId,
        );
        setTimeout(() => !cancelled && setReady(true), 500);
      })
      .catch(() => {
        if (!cancelled) setReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Suspense fallback={<p>Загрузка сканера…</p>}>
      {ready && (
        <Scanner
          constraints={
            deviceId
              ? { deviceId: { exact: deviceId } }
              : { facingMode: 'environment' }
          }
          formats={['qr_code']}
          onScan={onScan}
        />
      )}
    </Suspense>
  );
};
