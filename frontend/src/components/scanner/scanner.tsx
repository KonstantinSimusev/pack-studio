import { lazy, Suspense, useEffect, useState } from 'react';
import type { IDetectedBarcode } from '@yudiel/react-qr-scanner';

const Scanner = lazy(() =>
  import('@yudiel/react-qr-scanner').then((m) => ({ default: m.Scanner })),
);

interface ILazyScannerProps {
  onScan: (codes: IDetectedBarcode[]) => void;
}

export const LazyScanner = ({ onScan }: ILazyScannerProps) => {
  const [deviceId, setDeviceId] = useState<string | undefined>();

  useEffect(() => {
    navigator.mediaDevices
      .getUserMedia({ video: true })
      .then((stream) => {
        stream.getTracks().forEach((track) => track.stop());
        return navigator.mediaDevices.enumerateDevices();
      })
      .then((devices) =>
        setDeviceId(
          devices.find(
            (d) => d.kind === 'videoinput' && /iphone/i.test(d.label),
          )?.deviceId,
        ),
      )
      .catch(() => {});
  }, []);

  return (
    <Suspense fallback={<p>Загрузка сканера…</p>}>
      <Scanner
        constraints={
          deviceId
            ? { deviceId: { exact: deviceId } }
            : { facingMode: 'environment' }
        }
        formats={['qr_code']}
        onScan={onScan}
      />
    </Suspense>
  );
};
