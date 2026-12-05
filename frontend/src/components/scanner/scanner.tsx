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

// import {
//   lazy,
//   Suspense,
//   useCallback,
//   useEffect,
//   useRef,
//   useState,
// } from 'react';

// import type { IDetectedBarcode } from '@yudiel/react-qr-scanner';

// const Scanner = lazy(() =>
//   import('@yudiel/react-qr-scanner').then((m) => ({ default: m.Scanner })),
// );

// const ERRORS: Record<string, string> = {
//   NotAllowedError:
//     'Доступ к камере запрещён. Разрешите его в настройках браузера и повторите.',
//   NotFoundError: 'Камера не найдена на устройстве.',
//   NotReadableError:
//     'Камера занята другим приложением. Закройте его и повторите.',
//   OverconstrainedError: 'Выбранная камера недоступна, пробуем другую.',
// };

// // Разогрев нужен только на десктопе: там названия камер скрыты до выдачи
// // разрешения, и мы ищем камеру iPhone (Continuity Camera на Mac).
// // На Android сразу открываем сканер — «закрыл/открыл» и есть источник гонки.
// const isMobile = () =>
//   'ontouchstart' in window || /Android|iPhone|iPad/i.test(navigator.userAgent);

// interface ILazyScannerProps {
//   onScan: (codes: IDetectedBarcode[]) => void;
// }

// export const LazyScanner = ({ onScan }: ILazyScannerProps) => {
//   const [deviceId, setDeviceId] = useState<string | undefined>();
//   const [ready, setReady] = useState(false);
//   const [avoidDevice, setAvoidDevice] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [attempt, setAttempt] = useState(0);

//   const wrapRef = useRef<HTMLDivElement>(null);
//   const retriesRef = useRef(0);

//   useEffect(() => {
//     let cancelled = false;
//     let timer: number | undefined;

//     setError(null);
//     setReady(false);

//     if (isMobile()) {
//       // Камеру запрашивает сам Scanner — без разогрева нет и гонки
//       setReady(true);
//       return () => {
//         cancelled = true;
//       };
//     }

//     if (!navigator.mediaDevices?.getUserMedia) {
//       // Незащищённый контекст или очень старый браузер
//       setError('unsupported');
//       return () => {
//         cancelled = true;
//       };
//     }

//     navigator.mediaDevices
//       .getUserMedia({ video: true })
//       .then((stream) => {
//         stream.getTracks().forEach((t) => t.stop());
//         return navigator.mediaDevices.enumerateDevices();
//       })
//       .then((devices) => {
//         if (cancelled) return;
//         setDeviceId(
//           devices.find(
//             (d) => d.kind === 'videoinput' && /iphone/i.test(d.label),
//           )?.deviceId,
//         );
//         // Камера уже отпущена; на десктопе гонка почти не встречается,
//         // но небольшая пауза не помешает
//         timer = window.setTimeout(() => !cancelled && setReady(true), 500);
//       })
//       .catch(() => {
//         // Разрешение не выдали / камеры нет — пусть Scanner запросит сам
//         if (!cancelled) setReady(true);
//       });

//     return () => {
//       cancelled = true;
//       window.clearTimeout(timer);
//     };
//   }, [attempt]);

//   // Наблюдатель: если через 3 секунды видео так и не играет
//   // (рамка есть, картинка чёрная, onError молчит) — перезапускаем сканер
//   useEffect(() => {
//     if (!ready || error) return;

//     const timer = window.setTimeout(() => {
//       const video = wrapRef.current?.querySelector('video');
//       const alive =
//         !!video &&
//         video.readyState >= 2 &&
//         !video.paused &&
//         video.videoWidth > 0;

//       if (alive) {
//         retriesRef.current = 0;
//         return;
//       }
//       if (retriesRef.current < 2) {
//         retriesRef.current += 1;
//         setAttempt((a) => a + 1);
//       } else {
//         setError('unknown');
//       }
//     }, 3000);

//     return () => window.clearTimeout(timer);
//   }, [ready, error, attempt]);

//   const handleError = useCallback(
//     (e: unknown) => {
//       const name = (e as DOMException)?.name;
//       // Камера с сохранённым deviceId не открылась — второй заход без него
//       if (deviceId && !avoidDevice) {
//         setAvoidDevice(true);
//         setAttempt((a) => a + 1);
//         return;
//       }
//       setError(name ?? 'unknown');
//     },
//     [deviceId, avoidDevice],
//   );

//   return (
//     <div ref={wrapRef}>
//       <Suspense fallback={<p>Загрузка сканера…</p>}>
//         {ready && !error && (
//           <Scanner
//             key={attempt}
//             constraints={
//               deviceId && !avoidDevice
//                 ? { deviceId: { exact: deviceId } }
//                 : { facingMode: 'environment' }
//             }
//             formats={['qr_code']}
//             onScan={onScan}
//             onError={handleError}
//           />
//         )}
//       </Suspense>
//       {error && (
//         <div>
//           <p>{ERRORS[error] ?? 'Не удалось открыть камеру.'}</p>
//           <p>Код ошибки: {error}</p>
//           <button
//             onClick={() => {
//               retriesRef.current = 0;
//               setAttempt((a) => a + 1);
//             }}
//           >
//             Повторить
//           </button>
//         </div>
//       )}
//     </div>
//   );
// };

// import { lazy, Suspense, useEffect, useState } from 'react';
// import type { IDetectedBarcode } from '@yudiel/react-qr-scanner';

// const Scanner = lazy(() =>
//   import('@yudiel/react-qr-scanner').then((m) => ({ default: m.Scanner })),
// );

// interface ILazyScannerProps {
//   onScan: (codes: IDetectedBarcode[]) => void;
// }

// export const LazyScanner = ({ onScan }: ILazyScannerProps) => {
//   const [deviceId, setDeviceId] = useState<string | undefined>();

//   useEffect(() => {
//     navigator.mediaDevices
//       .getUserMedia({ video: true })
//       .then((stream) => {
//         stream.getTracks().forEach((track) => track.stop());
//         return navigator.mediaDevices.enumerateDevices();
//       })
//       .then((devices) =>
//         setDeviceId(
//           devices.find(
//             (d) => d.kind === 'videoinput' && /iphone/i.test(d.label),
//           )?.deviceId,
//         ),
//       )
//       .catch(() => {});
//   }, []);

//   return (
//     <Suspense fallback={<p>Загрузка сканера…</p>}>
//       <Scanner
//         constraints={
//           deviceId
//             ? { deviceId: { exact: deviceId } }
//             : { facingMode: 'environment' }
//         }
//         formats={['qr_code']}
//         onScan={onScan}
//       />
//     </Suspense>
//   );
// };
